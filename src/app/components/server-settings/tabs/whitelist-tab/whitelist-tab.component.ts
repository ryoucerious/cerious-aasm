import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ServerInstance } from '../../../../core/models/server-instance.model';
import { MessagingService } from '../../../../core/services/messaging/messaging.service';

type WhitelistSettings = Pick<ServerInstance, 'useExclusiveList' | 'exclusiveJoinPlayerIds' | 'exclusiveJoinPlayers' | 'adminPlayers'> & { id?: string };
type WhitelistPlayer = NonNullable<ServerInstance['exclusiveJoinPlayers']>[number];
type StatusType = 'success' | 'error' | 'warning';

/** Admins go to AllowedCheaterAccountIDs.txt; priority players to PlayersJoinNoCheckList.txt. */
export type AccessList = 'admins' | 'priority';

/** What the two files ARK reads hold, from load-player-access-files. */
interface PlayerAccessFiles {
  success?: boolean;
  adminIds?: string[];
  priorityIds?: string[];
}

const STATUS_DISPLAY_MS = 5000;
/** ASA names each player by an EOS ID: 32 hexadecimal characters. */
const EOS_ID = /^[0-9a-f]{32}$/i;
const NOT_AN_EOS_ID = 'That is not an EOS ID. An EOS ID is 32 characters, 0-9 and a-f: copy it from the Players page or the server log.';
const LIST_NAMES: Record<AccessList, string> = { admins: 'admin', priority: 'priority' };

/**
 * Player Access: the admins and the priority players of one server. Both lists live in its
 * config.json; the backend writes them to the files ARK reads on every save and before every start.
 * A list the config has never held is taken in from its file, so one made by hand is not lost.
 */
@Component({
  selector: 'app-whitelist-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './whitelist-tab.component.html'
})
export class WhitelistTabComponent implements OnChanges, OnDestroy {
  @Input() serverInstance: WhitelistSettings | null = null;
  @Input() isLocked = false;

  @Output() saveSettings = new EventEmitter<void>();
  @Output() validateField = new EventEmitter<{key: string, value: unknown}>();

  showAddPlayerModal = false;
  showBulkAddModal = false;
  showRemoveConfirmModal = false;
  playerToRemove = '';
  /** The list the open dialog adds to or removes from. */
  activeList: AccessList = 'priority';

  newPlayerId = '';
  newPlayerName = '';
  bulkPlayerIds = '';

  statusMessage = '';
  statusType: StatusType = 'success';
  private statusTimer: ReturnType<typeof setTimeout> | null = null;
  private adoption: Subscription | null = null;

  constructor(private messaging: MessagingService) {}

  ngOnChanges(changes: SimpleChanges): void {
    const change = changes['serverInstance'];
    if (!change) return;
    if (change.previousValue?.id !== change.currentValue?.id) {
      this.closeModal();
      this.clearStatus();
    }
    // Older configs kept bare ids; the list shows player entries.
    const server = this.serverInstance;
    if (server?.exclusiveJoinPlayerIds?.length && !server.exclusiveJoinPlayers) {
      server.exclusiveJoinPlayers = server.exclusiveJoinPlayerIds.map(playerId => this.newEntry(playerId));
    }
    this.adoptFileLists();
  }

  ngOnDestroy(): void {
    this.clearStatus();
    this.adoption?.unsubscribe();
  }

  get whitelistEnabled(): boolean {
    return this.serverInstance?.useExclusiveList === true;
  }

  /** The priority players. */
  get whitelistedPlayers(): WhitelistPlayer[] {
    return this.serverInstance?.exclusiveJoinPlayers ?? [];
  }

  get adminPlayers(): WhitelistPlayer[] {
    return this.serverInstance?.adminPlayers ?? [];
  }

  /** "admin" or "priority", as in "the admin list". */
  listName(list: AccessList = this.activeList): string {
    return LIST_NAMES[list];
  }

  trackByPlayerId(_index: number, player: WhitelistPlayer): string {
    return player.playerId;
  }

  /** Turning Exclusive Join off keeps the list: its players still join a full server. */
  onUseExclusiveListChange(enabled: boolean) {
    if (!this.serverInstance) return;
    this.serverInstance.useExclusiveList = enabled;
    this.validateField.emit({ key: 'useExclusiveList', value: enabled });
    this.saveSettings.emit();
  }

  openAddPlayerModal(list: AccessList = 'priority') {
    this.activeList = list;
    this.newPlayerId = '';
    this.newPlayerName = '';
    this.showAddPlayerModal = true;
  }

  openBulkAddModal(list: AccessList = 'priority') {
    this.activeList = list;
    this.bulkPlayerIds = '';
    this.showBulkAddModal = true;
  }

  openRemoveConfirmModal(playerId: string, list: AccessList = 'priority') {
    this.activeList = list;
    this.playerToRemove = playerId;
    this.showRemoveConfirmModal = true;
  }

  closeModal() {
    this.showAddPlayerModal = false;
    this.showBulkAddModal = false;
    this.showRemoveConfirmModal = false;
    this.newPlayerId = '';
    this.newPlayerName = '';
    this.bulkPlayerIds = '';
    this.playerToRemove = '';
  }

  addPlayer() {
    const typed = this.newPlayerId.trim();
    if (!typed || !this.serverInstance) return;
    if (!EOS_ID.test(typed)) {
      this.showStatus(NOT_AN_EOS_ID, 'error');
      return;
    }
    const playerId = typed.toLowerCase();
    if (this.players(this.activeList).some(player => player.playerId.toLowerCase() === playerId)) {
      this.showStatus(`That player is already on the ${this.listName()} list`, 'warning');
      return;
    }

    this.addEntries(this.activeList, [this.newEntry(playerId, this.newPlayerName.trim() || undefined)]);
    this.saveSettings.emit();
    this.closeModal();
  }

  removePlayer() {
    const server = this.serverInstance;
    if (!this.playerToRemove || !server) return;

    const remaining = this.players(this.activeList).filter(player => player.playerId !== this.playerToRemove);
    if (this.activeList === 'admins') {
      server.adminPlayers = remaining;
    } else {
      server.exclusiveJoinPlayers = remaining;
      server.exclusiveJoinPlayerIds = (server.exclusiveJoinPlayerIds ?? []).filter(id => id !== this.playerToRemove);
    }

    this.showStatus(`Player removed from the ${this.listName()} list`, 'success');
    this.saveSettings.emit();
    this.closeModal();
  }

  clearList(list: AccessList) {
    const server = this.serverInstance;
    if (!server) return;
    if (!confirm(`Remove every player from the ${this.listName(list)} list? This cannot be undone.`)) return;

    if (list === 'admins') {
      server.adminPlayers = [];
    } else {
      server.exclusiveJoinPlayerIds = [];
      server.exclusiveJoinPlayers = [];
    }
    this.showStatus(`The ${this.listName(list)} list is empty`, 'success');
    this.saveSettings.emit();
  }

  bulkAddPlayers() {
    if (!this.serverInstance) return;
    const lines = this.bulkPlayerIds.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const valid = lines.filter(line => EOS_ID.test(line)).map(line => line.toLowerCase());
    const invalid = lines.length - valid.length;

    if (valid.length === 0) {
      this.showStatus('No EOS IDs found. An EOS ID is 32 characters, 0-9 and a-f.', 'error');
      return;
    }

    const listed = new Set(this.players(this.activeList).map(player => player.playerId.toLowerCase()));
    const added: string[] = [];
    for (const playerId of valid) {
      if (listed.has(playerId)) continue;
      listed.add(playerId);
      added.push(playerId);
    }
    const duplicates = valid.length - added.length;
    const list = this.listName();

    if (added.length > 0) {
      this.addEntries(this.activeList, added.map(playerId => this.newEntry(playerId)));
      this.saveSettings.emit();
      const skipped = [
        duplicates > 0 ? `${duplicates} already listed` : '',
        invalid > 0 ? `${invalid} not an EOS ID` : ''
      ].filter(Boolean);
      this.showStatus(`Added ${added.length} player(s) to the ${list} list${skipped.map(part => `; ${part}`).join('')}`, 'success');
    } else {
      this.showStatus(`All ${duplicates} player(s) are already on the ${list} list`, 'warning');
    }
    this.closeModal();
  }

  private players(list: AccessList): WhitelistPlayer[] {
    return list === 'admins' ? this.adminPlayers : this.whitelistedPlayers;
  }

  private addEntries(list: AccessList, entries: WhitelistPlayer[]): void {
    const server = this.serverInstance;
    if (!server) return;
    if (list === 'admins') {
      server.adminPlayers = [...this.adminPlayers, ...entries];
      return;
    }
    server.exclusiveJoinPlayers = [...this.whitelistedPlayers, ...entries];
    server.exclusiveJoinPlayerIds = [...(server.exclusiveJoinPlayerIds ?? []), ...entries.map(entry => entry.playerId)];
  }

  /**
   * A list the config has never held may exist as a file made by hand: shown here from the file
   * ARK reads, and stored with the next save. Nothing is saved now.
   */
  private adoptFileLists(): void {
    this.adoption?.unsubscribe();
    this.adoption = null;
    const server = this.serverInstance;
    if (!server?.id) return;
    const adminsUnset = () => server.adminPlayers === undefined;
    const priorityUnset = () => server.exclusiveJoinPlayers === undefined && server.exclusiveJoinPlayerIds === undefined;
    if (!adminsUnset() && !priorityUnset()) return;

    this.adoption = this.messaging.sendMessage<PlayerAccessFiles>('load-player-access-files', { instanceId: server.id }).subscribe({
      next: files => {
        if (this.serverInstance !== server || !files?.success) return;
        if (adminsUnset() && files.adminIds?.length) {
          server.adminPlayers = files.adminIds.map(playerId => ({ playerId }));
        }
        if (priorityUnset() && files.priorityIds?.length) {
          server.exclusiveJoinPlayers = files.priorityIds.map(playerId => ({ playerId }));
          server.exclusiveJoinPlayerIds = [...files.priorityIds];
        }
      },
      // The lists stay unset: their files are left as they are.
      error: () => undefined
    });
  }

  private newEntry(playerId: string, playerName?: string): WhitelistPlayer {
    return { playerId, playerName, dateAdded: new Date().toLocaleDateString() };
  }

  private showStatus(message: string, type: StatusType) {
    this.clearStatus();
    this.statusMessage = message;
    this.statusType = type;
    this.statusTimer = setTimeout(() => {
      this.statusTimer = null;
      this.statusMessage = '';
    }, STATUS_DISPLAY_MS);
  }

  private clearStatus(): void {
    if (this.statusTimer) {
      clearTimeout(this.statusTimer);
      this.statusTimer = null;
    }
    this.statusMessage = '';
  }
}
