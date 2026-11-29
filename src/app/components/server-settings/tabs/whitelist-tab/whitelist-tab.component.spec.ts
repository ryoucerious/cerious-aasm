import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { WhitelistTabComponent } from './whitelist-tab.component';
import { MessagingService } from '../../../../core/services/messaging/messaging.service';

/** EOS IDs: 32 hexadecimal characters. */
const ID_A = '0002a1b2c3d4e5f60718293a4b5c6d7e';
const ID_B = '0002ffffffffffffffffffffffffffff';
const ID_C = '0002cccccccccccccccccccccccccccc';

describe('WhitelistTabComponent', () => {
  let component: WhitelistTabComponent;
  let fixture: ComponentFixture<WhitelistTabComponent>;
  let messaging: { sendMessage: jasmine.Spy };

  beforeEach(async () => {
    messaging = { sendMessage: jasmine.createSpy('sendMessage').and.returnValue(of({ success: true, adminIds: [], priorityIds: [] })) };
    await TestBed.configureTestingModule({
      imports: [WhitelistTabComponent],
      providers: [{ provide: MessagingService, useValue: messaging }]
    }).compileComponents();
    fixture = TestBed.createComponent(WhitelistTabComponent);
    component = fixture.componentInstance;
    component.serverInstance = {
      useExclusiveList: false,
      exclusiveJoinPlayerIds: [],
      exclusiveJoinPlayers: [],
      adminPlayers: []
    };
    fixture.detectChanges();
  });

  const server = () => component.serverInstance!;
  const text = () => (fixture.nativeElement as HTMLElement).textContent || '';

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an Admins list and a Priority Players list, Exclusive Join or not', () => {
    server().adminPlayers = [{ playerId: ID_A, playerName: 'Boss' }];
    server().exclusiveJoinPlayers = [{ playerId: ID_B, playerName: 'Regular' }];
    fixture.detectChanges();

    expect(text()).toContain('Admins');
    expect(text()).toContain('AllowedCheaterAccountIDs.txt');
    expect(text()).toContain('Priority Players');
    expect(text()).toContain('PlayersJoinNoCheckList.txt');
    expect(text()).toContain('Boss');
    expect(text()).toContain('Regular');
  });

  it('should return whitelistEnabled based on serverInstance', () => {
    expect(component.whitelistEnabled).toBeFalse();
    server().useExclusiveList = true;
    expect(component.whitelistEnabled).toBeTrue();
  });

  it('should return empty whitelistedPlayers when none exist', () => {
    expect(component.whitelistedPlayers).toEqual([]);
  });

  it('should return whitelistedPlayers from serverInstance', () => {
    const players = [{ playerId: '123', playerName: 'Test', dateAdded: '1/1/2026' }];
    server().exclusiveJoinPlayers = players;
    expect(component.whitelistedPlayers).toEqual(players);
  });

  it('reading the list leaves the server untouched', () => {
    component.serverInstance = { exclusiveJoinPlayerIds: ['a'] };
    expect(component.whitelistedPlayers).toEqual([]);
    expect(component.adminPlayers).toEqual([]);
    expect(server().exclusiveJoinPlayers).toBeUndefined();
    expect(server().adminPlayers).toBeUndefined();
  });

  it('should emit saveSettings and validateField on useExclusiveList change', () => {
    spyOn(component.saveSettings, 'emit');
    spyOn(component.validateField, 'emit');
    component.onUseExclusiveListChange(true);
    expect(component.validateField.emit).toHaveBeenCalledWith({ key: 'useExclusiveList', value: true });
    expect(component.saveSettings.emit).toHaveBeenCalled();
  });

  it('keeps the players when Exclusive Join is turned off', () => {
    component.serverInstance = {
      useExclusiveList: true,
      exclusiveJoinPlayerIds: ['a', 'b'],
      exclusiveJoinPlayers: [{ playerId: 'a' }, { playerId: 'b' }]
    };
    component.onUseExclusiveListChange(false);
    expect(server().useExclusiveList).toBeFalse();
    expect(server().exclusiveJoinPlayerIds).toEqual(['a', 'b']);
    expect(server().exclusiveJoinPlayers?.length).toBe(2);
  });

  it('should open and close add player modal', () => {
    component.openAddPlayerModal();
    expect(component.showAddPlayerModal).toBeTrue();
    component.closeModal();
    expect(component.showAddPlayerModal).toBeFalse();
  });

  it('should open and close bulk add modal', () => {
    component.openBulkAddModal();
    expect(component.showBulkAddModal).toBeTrue();
    component.closeModal();
    expect(component.showBulkAddModal).toBeFalse();
  });

  it('adds a priority player, stored lowercase, and saves', () => {
    spyOn(component.saveSettings, 'emit');
    component.openAddPlayerModal();
    component.newPlayerId = `  ${ID_A.toUpperCase()}  `;
    component.newPlayerName = 'Player1';
    component.addPlayer();
    expect(server().exclusiveJoinPlayers?.length).toBe(1);
    expect(server().exclusiveJoinPlayers?.[0].playerId).toBe(ID_A);
    expect(server().exclusiveJoinPlayers?.[0].playerName).toBe('Player1');
    expect(server().exclusiveJoinPlayerIds).toContain(ID_A);
    expect(server().adminPlayers).toEqual([]);
    expect(component.saveSettings.emit).toHaveBeenCalled();
    expect(component.showAddPlayerModal).toBeFalse();
  });

  it('adds an admin to the admin list only, and saves', () => {
    spyOn(component.saveSettings, 'emit');
    component.openAddPlayerModal('admins');
    component.newPlayerId = ID_A;
    component.addPlayer();
    expect(server().adminPlayers?.map(player => player.playerId)).toEqual([ID_A]);
    expect(server().exclusiveJoinPlayers).toEqual([]);
    expect(component.saveSettings.emit).toHaveBeenCalled();
  });

  it('refuses an ID that is not an EOS ID', () => {
    spyOn(component.saveSettings, 'emit');
    component.openAddPlayerModal('admins');
    component.newPlayerId = '76561198000000000';
    component.addPlayer();
    expect(server().adminPlayers).toEqual([]);
    expect(component.saveSettings.emit).not.toHaveBeenCalled();
    expect(component.statusType).toBe('error');
    expect(component.statusMessage).toContain('EOS ID');
    expect(component.showAddPlayerModal).toBeTrue();
  });

  it('should not add a duplicate player', () => {
    server().exclusiveJoinPlayers = [{ playerId: ID_A }];
    component.openAddPlayerModal();
    component.newPlayerId = ID_A.toUpperCase();
    spyOn(component.saveSettings, 'emit');
    component.addPlayer();
    expect(component.saveSettings.emit).not.toHaveBeenCalled();
    expect(component.statusMessage).toBe('That player is already on the priority list');
  });

  it('lets the same player be an admin and a priority player', () => {
    server().exclusiveJoinPlayers = [{ playerId: ID_A }];
    component.openAddPlayerModal('admins');
    component.newPlayerId = ID_A;
    component.addPlayer();
    expect(server().adminPlayers?.map(player => player.playerId)).toEqual([ID_A]);
  });

  it('should not add a player with empty id', () => {
    spyOn(component.saveSettings, 'emit');
    component.newPlayerId = '   ';
    component.addPlayer();
    expect(component.saveSettings.emit).not.toHaveBeenCalled();
  });

  it('should open remove confirm modal and remove player', () => {
    server().exclusiveJoinPlayers = [{ playerId: 'abc' }];
    server().exclusiveJoinPlayerIds = ['abc'];
    spyOn(component.saveSettings, 'emit');
    component.openRemoveConfirmModal('abc');
    expect(component.showRemoveConfirmModal).toBeTrue();
    expect(component.playerToRemove).toBe('abc');
    component.removePlayer();
    expect(server().exclusiveJoinPlayers?.length).toBe(0);
    expect(server().exclusiveJoinPlayerIds?.length).toBe(0);
    expect(component.saveSettings.emit).toHaveBeenCalled();
    expect(component.statusMessage).toBe('Player removed from the priority list');
    expect(component.statusType).toBe('success');
  });

  it('removes an admin from the admin list only', () => {
    server().adminPlayers = [{ playerId: ID_A }];
    server().exclusiveJoinPlayers = [{ playerId: ID_A }];
    component.openRemoveConfirmModal(ID_A, 'admins');
    component.removePlayer();
    expect(server().adminPlayers).toEqual([]);
    expect(server().exclusiveJoinPlayers?.length).toBe(1);
    expect(component.statusMessage).toBe('Player removed from the admin list');
  });

  it('should bulk add players and emit saveSettings', () => {
    spyOn(component.saveSettings, 'emit');
    component.openBulkAddModal();
    component.bulkPlayerIds = `${ID_A}\n${ID_B}\n${ID_C}`;
    component.bulkAddPlayers();
    expect(server().exclusiveJoinPlayers?.length).toBe(3);
    expect(component.saveSettings.emit).toHaveBeenCalled();
    expect(component.statusMessage).toBe('Added 3 player(s) to the priority list');
  });

  it('should skip duplicates and non-EOS lines during bulk add and say how many', () => {
    server().adminPlayers = [{ playerId: ID_A }];
    spyOn(component.saveSettings, 'emit');
    component.openBulkAddModal('admins');
    component.bulkPlayerIds = `${ID_A}\n${ID_B}\n\n${ID_B}\nnot-an-id`;
    component.bulkAddPlayers();
    expect(server().adminPlayers?.map(player => player.playerId)).toEqual([ID_A, ID_B]);
    expect(component.saveSettings.emit).toHaveBeenCalled();
    expect(component.statusMessage).toBe('Added 1 player(s) to the admin list; 2 already listed; 1 not an EOS ID');
  });

  it('says so when a bulk add finds nothing new', () => {
    server().exclusiveJoinPlayers = [{ playerId: ID_A }];
    spyOn(component.saveSettings, 'emit');
    component.openBulkAddModal();
    component.bulkPlayerIds = ID_A;
    component.bulkAddPlayers();
    expect(component.saveSettings.emit).not.toHaveBeenCalled();
    expect(component.statusMessage).toBe('All 1 player(s) are already on the priority list');
    expect(component.statusType).toBe('warning');
  });

  it('says so when a bulk add holds no EOS IDs', () => {
    spyOn(component.saveSettings, 'emit');
    component.openBulkAddModal();
    component.bulkPlayerIds = 'abc\n123';
    component.bulkAddPlayers();
    expect(component.saveSettings.emit).not.toHaveBeenCalled();
    expect(component.statusType).toBe('error');
  });

  it('clears one list after confirming, leaving the other', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(component.saveSettings, 'emit');
    server().adminPlayers = [{ playerId: ID_A }];
    server().exclusiveJoinPlayers = [{ playerId: ID_B }];
    server().exclusiveJoinPlayerIds = [ID_B];

    component.clearList('admins');

    expect(server().adminPlayers).toEqual([]);
    expect(server().exclusiveJoinPlayers?.length).toBe(1);
    expect(component.saveSettings.emit).toHaveBeenCalled();
  });

  it('clears the status after a few seconds, and not after it is destroyed', () => {
    jasmine.clock().install();
    try {
      component.playerToRemove = 'x';
      component.removePlayer();
      jasmine.clock().tick(5000);
      expect(component.statusMessage).toBe('');

      component.playerToRemove = 'x';
      component.removePlayer();
      component.ngOnDestroy();
      component.statusMessage = 'kept';
      jasmine.clock().tick(5000);
      expect(component.statusMessage).toBe('kept');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('should trackByPlayerId', () => {
    expect(component.trackByPlayerId(0, { playerId: 'abc' })).toBe('abc');
  });

  it('should migrate old string array format in ngOnChanges', () => {
    fixture.componentRef.setInput('serverInstance', { id: 'A', exclusiveJoinPlayerIds: ['id1', 'id2'], adminPlayers: [] });
    fixture.detectChanges();
    expect(server().exclusiveJoinPlayers?.length).toBe(2);
    expect(server().exclusiveJoinPlayers?.[0].playerId).toBe('id1');
  });

  it('closes an open confirmation when the server changes', () => {
    fixture.componentRef.setInput('serverInstance', { id: 'A', exclusiveJoinPlayers: [{ playerId: 'x' }] });
    fixture.detectChanges();
    component.openRemoveConfirmModal('x');
    fixture.componentRef.setInput('serverInstance', { id: 'B', exclusiveJoinPlayers: [{ playerId: 'x' }] });
    fixture.detectChanges();
    expect(component.showRemoveConfirmModal).toBeFalse();
    expect(component.playerToRemove).toBe('');
  });

  // Lists made by hand before the panel kept them: the files ARK reads still hold them.
  describe('lists the config has not stored yet', () => {
    it('adopts lists Cerious has not stored, from the files ARK reads, without saving', () => {
      messaging.sendMessage.and.returnValue(of({ success: true, adminIds: [ID_A], priorityIds: [ID_B] }));
      spyOn(component.saveSettings, 'emit');

      fixture.componentRef.setInput('serverInstance', { id: 'A' });
      fixture.detectChanges();

      expect(messaging.sendMessage).toHaveBeenCalledWith('load-player-access-files', { instanceId: 'A' });
      expect(server().adminPlayers?.map(player => player.playerId)).toEqual([ID_A]);
      expect(server().exclusiveJoinPlayers?.map(player => player.playerId)).toEqual([ID_B]);
      expect(server().exclusiveJoinPlayerIds).toEqual([ID_B]);
      expect(component.saveSettings.emit).not.toHaveBeenCalled();
    });

    it('leaves a list the config already holds as it is', () => {
      messaging.sendMessage.and.returnValue(of({ success: true, adminIds: [ID_A], priorityIds: [ID_B] }));

      fixture.componentRef.setInput('serverInstance', { id: 'A', adminPlayers: [], exclusiveJoinPlayers: [{ playerId: ID_C }] });
      fixture.detectChanges();

      expect(messaging.sendMessage).not.toHaveBeenCalledWith('load-player-access-files', jasmine.anything());
      expect(server().adminPlayers).toEqual([]);
      expect(server().exclusiveJoinPlayers?.map(player => player.playerId)).toEqual([ID_C]);
    });

    it('leaves the lists unset when the files are empty or cannot be read', () => {
      messaging.sendMessage.and.returnValue(of({ success: false, error: 'EACCES' }));

      fixture.componentRef.setInput('serverInstance', { id: 'A' });
      fixture.detectChanges();

      expect(server().adminPlayers).toBeUndefined();
      expect(server().exclusiveJoinPlayers).toBeUndefined();
    });

    it('ignores a reply for a server no longer shown', () => {
      const reply = new Subject<unknown>();
      messaging.sendMessage.and.returnValue(reply);
      fixture.componentRef.setInput('serverInstance', { id: 'A' });
      fixture.detectChanges();
      const first = server();

      messaging.sendMessage.and.returnValue(of({ success: true, adminIds: [], priorityIds: [] }));
      fixture.componentRef.setInput('serverInstance', { id: 'B' });
      fixture.detectChanges();
      reply.next({ success: true, adminIds: [ID_A], priorityIds: [ID_B] });

      expect(first.adminPlayers).toBeUndefined();
      expect(server().adminPlayers).toBeUndefined();
    });
  });
});
