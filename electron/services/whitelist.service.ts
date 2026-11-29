import * as fs from 'fs';
import * as path from 'path';
import { getArkServerDir, getInstanceAdminListPath, getInstanceWhitelistPath } from '../utils/ark/ark-server/ark-server-paths.utils';
import { getInstanceDir } from '../utils/ark/instance.utils';

export interface WhitelistResult {
  success: boolean;
  message?: string;
  playerIds?: string[];
  error?: string;
}

/** The panel's copy, in the instance folder. */
const LIST_FILE = 'PlayersExclusiveJoinList.txt';
/** The file the dedicated server reads, next to the executable; see getInstanceWhitelistPath. */
const RUNTIME_LIST_FILE = 'PlayersJoinNoCheckList.txt';
const HEADER_LINES = [
  '# ARK: Survival Ascended Exclusive Join List',
  '# One EOS/Player ID per line',
  '# Lines starting with # are comments and will be ignored',
  '# This file is managed by Cerious AASM',
];

function renderList(playerIds: string[]): string {
  return [...HEADER_LINES, '', ...playerIds].join('\n');
}

/**
 * The ids fit to write, once each. Only letters and digits: an id from a hand-edited config.json
 * with a space or line break in it would otherwise reach the file as two ids, or as a broken one.
 */
function fileIds(playerIds: unknown[]): string[] {
  const ids = playerIds
    .map(id => (typeof id === 'string' ? id.trim() : ''))
    .filter(id => /^[0-9A-Za-z]+$/.test(id));
  return [...new Set(ids)];
}

/** One EOS id per line and nothing else: ARK takes every line, a '#' comment included, as an id. */
function renderRuntimeList(playerIds: string[]): string {
  return fileIds(playerIds).map(id => `${id}\n`).join('');
}

/** The ids in a file ARK reads; none when it does not exist. */
function readIds(file: string): string[] {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith('#'));
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * The exclusive-join list. The instance folder holds the panel's copy, PlayersExclusiveJoinList.txt
 * with a comment header. The server reads a different file, PlayersJoinNoCheckList.txt next to the
 * executable it runs, as bare ids and only at startup, so that one is rewritten on every save and
 * before every start.
 */
export class WhitelistService {
  private getListPath(instanceId: string): string {
    return path.join(getInstanceDir(instanceId), LIST_FILE);
  }

  /**
   * An instance with isolated binaries reads the list from its own Win64 folder, not the shared
   * install's. Falls back to the shared install when the instance cannot be resolved.
   */
  private getRuntimeListPath(instanceId: string): string {
    try {
      return getInstanceWhitelistPath(instanceId);
    } catch (error) {
      console.warn(`[whitelist] Could not resolve the whitelist path ARK reads for ${instanceId}; using the shared one:`, error);
      return path.join(getArkServerDir(), 'ShooterGame', 'Binaries', 'Win64', RUNTIME_LIST_FILE);
    }
  }

  private writeRuntimeList(instanceId: string, playerIds: string[]): void {
    const runtimePath = this.getRuntimeListPath(instanceId);
    fs.mkdirSync(path.dirname(runtimePath), { recursive: true });
    fs.writeFileSync(runtimePath, renderRuntimeList(playerIds), 'utf8');
  }

  /** Replaces the list. Fails, creating nothing, when the instance folder does not exist. */
  writeWhitelistFile(instanceId: string, playerIds: string[]): WhitelistResult {
    try {
      const listPath = this.getListPath(instanceId);
      const ids = fileIds(playerIds);
      fs.writeFileSync(listPath, renderList(ids), 'utf8');
      this.writeRuntimeList(instanceId, ids);
      return { success: true, playerIds, message: `Saved ${playerIds.length} whitelisted players` };
    } catch (error) {
      return { success: false, error: `Failed to write whitelist file: ${describeError(error)}` };
    }
  }

  /**
   * Replaces AllowedCheaterAccountIDs.txt, which ARK reads from ShooterGame/Saved of the tree it
   * runs from. No admins writes an empty file, so a removed admin loses access at the next start.
   */
  writeAdminList(instanceId: string, playerIds: string[]): WhitelistResult {
    try {
      const adminPath = getInstanceAdminListPath(instanceId);
      fs.mkdirSync(path.dirname(adminPath), { recursive: true });
      fs.writeFileSync(adminPath, renderRuntimeList(playerIds), 'utf8');
      return { success: true, playerIds, message: `Saved ${playerIds.length} admins` };
    } catch (error) {
      return { success: false, error: `Failed to write the admin list: ${describeError(error)}` };
    }
  }

  /** The ids in the two files ARK reads, to take in lists made by hand before the panel kept them. */
  readPlayerAccessFiles(instanceId: string): { adminIds: string[]; priorityIds: string[] } {
    return {
      adminIds: readIds(getInstanceAdminListPath(instanceId)),
      priorityIds: readIds(this.getRuntimeListPath(instanceId))
    };
  }

  loadWhitelistFromInstance(instanceId: string): WhitelistResult {
    try {
      const listPath = this.getListPath(instanceId);
      if (!fs.existsSync(listPath)) {
        return { success: true, playerIds: [], message: 'No whitelist file found (empty whitelist)' };
      }

      const playerIds = fs.readFileSync(listPath, 'utf8')
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith('#'));
      return { success: true, playerIds, message: `Loaded ${playerIds.length} whitelisted players` };
    } catch (error) {
      return { success: false, error: `Failed to load whitelist: ${describeError(error)}` };
    }
  }

  addToInstanceWhitelist(instanceId: string, playerId: string): WhitelistResult {
    const loaded = this.loadWhitelistFromInstance(instanceId);
    if (!loaded.success) return loaded;

    const playerIds = loaded.playerIds || [];
    if (playerIds.includes(playerId)) {
      return { success: true, playerIds, message: `Player ${playerId} is already whitelisted` };
    }
    return this.writeWhitelistFile(instanceId, [...playerIds, playerId]);
  }

  removeFromInstanceWhitelist(instanceId: string, playerId: string): WhitelistResult {
    const loaded = this.loadWhitelistFromInstance(instanceId);
    if (!loaded.success) return loaded;

    const playerIds = loaded.playerIds || [];
    if (!playerIds.includes(playerId)) {
      return { success: true, playerIds, message: `Player ${playerId} was not in the whitelist` };
    }
    return this.writeWhitelistFile(instanceId, playerIds.filter(id => id !== playerId));
  }

  clearInstanceWhitelist(instanceId: string): WhitelistResult {
    return this.writeWhitelistFile(instanceId, []);
  }

  /**
   * Writes the instance's list where ARK reads it before a start, as bare ids: an empty file when
   * the instance has none. ARK reads the file only at startup.
   */
  copyWhitelistToMainDir(instanceId: string): WhitelistResult {
    try {
      const hasList = fs.existsSync(this.getListPath(instanceId));
      const loaded = this.loadWhitelistFromInstance(instanceId);
      if (!loaded.success) throw new Error(loaded.error);

      const playerIds = loaded.playerIds ?? [];
      this.writeRuntimeList(instanceId, playerIds);
      return hasList
        ? { success: true, playerIds, message: `Copied whitelist with ${playerIds.length} players to main ARK directory` }
        : { success: true, playerIds: [], message: 'Created empty whitelist file in main ARK directory' };
    } catch (error) {
      return { success: false, error: `Failed to copy whitelist to main directory: ${describeError(error)}` };
    }
  }
}

export const whitelistService = new WhitelistService();