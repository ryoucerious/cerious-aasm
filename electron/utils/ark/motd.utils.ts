/** The MOTD's INI form: GameUserSettings.ini [MessageOfTheDay] Message= and Duration= (seconds). */
export const MOTD_SECTION = '[MessageOfTheDay]';

export interface MotdSettings {
  motdMessage?: string;
  motdDuration?: number;
}

// Same line ends as the INI readers: ARK ends a line at a lone CR as well.
const LINE_BREAK = /\r\n|\r|\n/;

/** An INI value is one line, so ARK reads the two characters `\n` as a line break. */
export function encodeMotdMessage(message: string): string {
  return message.replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * The MOTD in INI text: the first Message and the first Duration under [MessageOfTheDay]. Only the
 * first, because the panel's lines come before ARK's stale ones in a merged file. The message stays
 * text however much it looks like a number; a Duration that is not a number is left out.
 */
export function readMotdFromIni(content: string): MotdSettings {
  const result: MotdSettings = {};
  let inMotd = false;
  let seenDuration = false;

  for (const rawLine of content.split(LINE_BREAK)) {
    const line = rawLine.trim();
    if (!line || line.startsWith(';') || line.startsWith('#')) continue;

    const header = /^\[(.*)\]$/.exec(line);
    if (header) {
      inMotd = line.toLowerCase() === MOTD_SECTION.toLowerCase();
      continue;
    }
    if (!inMotd) continue;

    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.substring(0, eqIdx).trim().toLowerCase();
    const value = line.substring(eqIdx + 1).trim();

    if (key === 'message' && result.motdMessage === undefined) {
      result.motdMessage = value.replace(/\\n/g, '\n');
    } else if (key === 'duration' && !seenDuration) {
      seenDuration = true;
      const duration = Number(value);
      if (value !== '' && Number.isFinite(duration)) result.motdDuration = duration;
    }
  }

  return result;
}
