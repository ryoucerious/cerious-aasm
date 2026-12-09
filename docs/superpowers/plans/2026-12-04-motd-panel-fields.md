# MOTD Panel Fields Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Edit the MOTD message and duration as General-tab fields, and stop an INI line edited while the server runs from losing to ARK's stale copy at the next start.

**Architecture:** `ArkConfigService` merges unmanaged lines from the panel's INI copy and ARK's by section and key, the panel's copy winning. `motdMessage`/`motdDuration` become managed config properties written to `[MessageOfTheDay]`, read back by `readIniSettings` and, for servers that predate them, by `readInstanceConfig`. A small `motd.utils` module holds the MOTD parsing so `instance.utils` need not import `ark-config.service` (which imports it).

**Tech Stack:** TypeScript, Electron main (Jest via `jest.electron.config.js`, global `fs`/`path` mocks in `test/setup.ts`), Angular 17 standalone components (Karma/Jasmine).

**Spec:** `docs/superpowers/specs/2026-12-04-motd-panel-fields-design.md`

## Global Constraints

- INI section `[MessageOfTheDay]`, keys `Message=` and `Duration=` (seconds), in GameUserSettings.ini only.
- Line breaks in the message are written as the two characters `\n` and read back as line breaks.
- An empty message writes no `[MessageOfTheDay]` lines.
- MOTD keys are managed only inside `[MessageOfTheDay]`, and only when the config has `motdMessage` or `motdDuration` defined (even `''`).
- When the panel's copy has a key in a section, ARK's copy's lines for that key in that section are dropped; all of the panel's lines for it are kept.
- An existing MOTD is the first `Message=`/`Duration=` under `[MessageOfTheDay]` in the panel's copy.
- No RCON push of the MOTD.
- The user has uncommitted changes in `ark-config.service.ts`, `instance.utils.ts`, their tests and `server.component.ts`. Keep them. Every file keeps its current line endings (CRLF: `ark-config.service*.ts`, `instance.utils*.ts`, both `server-instance` type files, `general-tab.component.ts`; LF: the meta JSON, `general-tab.component.html`, `local-runtime.ts`). New files use CRLF to match their neighbours. Never `sed -i`.
- No commits: the user's uncommitted work shares these files. Commit only when the user asks.

## Review Focus

1. A server the old merge already broke (panel's copy holds `Message=New`, then `Message=Old`) must run and show New after upgrading. Task 2 and Task 3 tests.
2. A message typed with Windows line breaks (CRLF) must stay one `Message=` line, never a new INI line or section. Task 1 (encode) and Task 2 tests.
3. A duration cleared in the UI (`null`) or not positive must write no `Duration=` line, while the message is still written. Task 2 test.
4. A message that looks like a number or a boolean (`12345`, `True`) stays text through Expert Mode saves and the existing-MOTD read. Task 1 and Task 2 tests.
5. `Message=`/`Duration=` in any other section are never dropped as managed or read as the MOTD. Task 2 tests.

---

### Task 1: Merge custom lines by key, panel's copy winning

**Files:**
- Modify: `electron/services/ark-config.service.ts` (`collectPreservedLines`, ~line 430; the comment in `writeIniFile`, ~line 529)
- Test: `electron/services/ark-config.service.test.ts` (inside `describe('INI key placement')`)

**Interfaces:**
- Produces: unchanged signatures. `collectPreservedLines(filePaths, managedKeys)` now drops, from each later file, every line whose section and lowercased key an earlier file already had.

- [ ] **Step 1: Write the failing tests**

```ts
// ARK rewrites its own copy from memory on shutdown, so a line edited in the panel while the
// server ran came back next to its old value, which ARK read last and used.
it('takes a custom setting both copies have from the panel\'s copy alone', () => {
  jest.mocked(getInstanceConfigDir).mockReturnValueOnce('RUNTIME');
  jest.mocked(isInstanceIsolated).mockReturnValueOnce(true);
  existing[GUS] = '[Custom]\nGreeting=New\n';
  existing['RUNTIME/GameUserSettings.ini'] = '[Custom]\nGreeting=Old\nOnlyArk=1\n';

  service.writeArkConfigFiles('INSTANCE_DIR', {}, 'a1');

  expect(writes[GUS]).toBe('[Custom]\nGreeting=New\nOnlyArk=1\n\n');
});

it('keeps a repeated setting from one copy, never a mix of both', () => {
  jest.mocked(getInstanceConfigDir).mockReturnValueOnce('RUNTIME');
  jest.mocked(isInstanceIsolated).mockReturnValueOnce(true);
  existing[GAME] = '[/script/shootergame.shootergamemode]\nConfigOverrideItemMaxQuantity=(A)\nConfigOverrideItemMaxQuantity=(B)\n';
  existing['RUNTIME/Game.ini'] = '[/script/shootergame.shootergamemode]\nconfigoverrideitemmaxquantity=(A)\nConfigOverrideItemMaxQuantity=(C)\n';

  service.writeArkConfigFiles('INSTANCE_DIR', {}, 'a1');

  expect(writes[GAME]).toBe('[/script/shootergame.shootergamemode]\nConfigOverrideItemMaxQuantity=(A)\nConfigOverrideItemMaxQuantity=(B)\n\n');
});

it('keeps a key from both copies when each has it in a different section', () => {
  jest.mocked(getInstanceConfigDir).mockReturnValueOnce('RUNTIME');
  jest.mocked(isInstanceIsolated).mockReturnValueOnce(true);
  existing[GUS] = '[A]\nK=1\n';
  existing['RUNTIME/GameUserSettings.ini'] = '[B]\nK=2\n';

  service.writeArkConfigFiles('INSTANCE_DIR', {}, 'a1');

  expect(writes[GUS]).toBe('[A]\nK=1\n\n[B]\nK=2\n\n');
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx jest --config jest.electron.config.js electron/services/ark-config.service.test.ts -t "copy alone|one copy|different section"`
Expected: the first two FAIL (the old value / the mixed list is kept); the third passes already (guards the section boundary).

- [ ] **Step 3: Change `collectPreservedLines` in `electron/services/ark-config.service.ts`**

For an existing section, build the set of lowercased keys (`line.substring(0, line.indexOf('=')).trim().toLowerCase()`) from `existing.lines` before appending, and append only the later file's lines whose key is not in it. Update the doc comment to say a key an earlier file has is taken from that file alone. In `writeIniFile`, replace "The editor is locked while the server runs, so nothing else is writing that copy." with a sentence saying a running server's copy is rewritten by ARK at shutdown, and the next start takes the panel's copy of any key both have.

- [ ] **Step 4: Run the whole service test file**

Run: `npx jest --config jest.electron.config.js electron/services/ark-config.service.test.ts`
Expected: PASS, including the existing "keeps custom lines from the instance copy and its own copy ARK reads, once each".

---

### Task 2: MOTD in the INI writer and reader

**Files:**
- Create: `electron/utils/ark/motd.utils.ts`, `electron/utils/ark/motd.utils.test.ts`
- Modify: `electron/services/ark-config.service.ts` (`managedSections`, `buildManagedKeySet`, `collectUnmappedLines`, `readIniSettings`)
- Modify: `electron/types/server-instance.types.ts` (`InstanceConfig`), `src/app/core/models/server-instance.model.ts` (`ServerInstance`)
- Test: `electron/services/ark-config.service.test.ts`

**Interfaces:**
- Produces (`motd.utils.ts`):
  - `export const MOTD_SECTION = '[MessageOfTheDay]';`
  - `export interface MotdSettings { motdMessage?: string; motdDuration?: number }`
  - `export function encodeMotdMessage(message: string): string`: each `\r\n`, `\r` or `\n` becomes the two characters `\n`.
  - `export function readMotdFromIni(content: string): MotdSettings`: the first `Message` and first `Duration` under a `[MessageOfTheDay]` header (header and keys case-insensitive, whitespace trimmed, value is everything after the first `=`); `Message` with each literal `\n` turned into a line break, kept as text; `Duration` as a number, left out unless finite. Splits lines with `/\r\n|\r|\n/` like the service.
- Produces (types): `motdMessage?: string; motdDuration?: number | null;` on `InstanceConfig` and `ServerInstance`.

- [ ] **Step 1: Write the failing `motd.utils` tests**

```ts
import { encodeMotdMessage, readMotdFromIni } from './motd.utils';

describe('motd.utils', () => {
  it('writes every kind of line break as \\n', () => {
    expect(encodeMotdMessage('One\r\nTwo\nThree\rFour')).toBe('One\\nTwo\\nThree\\nFour');
  });

  // The panel's lines came first in files the old merge wrote; ARK's stale value came after.
  it('reads the first Message and Duration under [MessageOfTheDay] only', () => {
    expect(readMotdFromIni('[ServerSettings]\nMessage=Nope\n[MessageOfTheDay]\nMessage=Hi\\nthere\nDuration=30\nMessage=Old\nDuration=5\n'))
      .toEqual({ motdMessage: 'Hi\nthere', motdDuration: 30 });
  });

  it('matches the section and keys in any case', () => {
    expect(readMotdFromIni('[messageoftheday]\r\nmessage = Hi\r\n')).toEqual({ motdMessage: 'Hi' });
  });

  it('keeps a message that looks like a number or contains = as text', () => {
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=12345')).toEqual({ motdMessage: '12345' });
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=a=b')).toEqual({ motdMessage: 'a=b' });
  });

  it('leaves out a duration that is not a number, and everything when there is no section', () => {
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=x\nDuration=soon')).toEqual({ motdMessage: 'x' });
    expect(readMotdFromIni('[ServerSettings]\nMessage=x')).toEqual({});
  });
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx jest --config jest.electron.config.js electron/utils/ark/motd.utils.test.ts`
Expected: FAIL, cannot find module `./motd.utils`.

- [ ] **Step 3: Create `electron/utils/ark/motd.utils.ts` with the Interfaces above, then rerun**

Expected: PASS.

- [ ] **Step 4: Write the failing service tests**

In `describe('buildIniFiles')`:

```ts
it('writes the MOTD to [MessageOfTheDay], its line breaks as \\n', () => {
  expect(service.buildIniFiles({ motdMessage: 'Welcome!\r\nWipe Friday', motdDuration: 30 })['GameUserSettings.ini'])
    .toBe('[MessageOfTheDay]\nMessage=Welcome!\\nWipe Friday\nDuration=30\n\n');
});

it('writes no MOTD lines for an empty message, and no Duration line for an unusable one', () => {
  expect(service.buildIniFiles({ motdMessage: '', motdDuration: 30 })['GameUserSettings.ini']).toBe('');
  expect(service.buildIniFiles({ motdMessage: 'Hi', motdDuration: null })['GameUserSettings.ini']).toBe('[MessageOfTheDay]\nMessage=Hi\n\n');
  expect(service.buildIniFiles({ motdMessage: 'Hi', motdDuration: 0 })['GameUserSettings.ini']).toBe('[MessageOfTheDay]\nMessage=Hi\n\n');
});

it('strips control characters from the MOTD', () => {
  expect(service.buildIniFiles({ motdMessage: 'a\u0000b\tc' })['GameUserSettings.ini']).toBe('[MessageOfTheDay]\nMessage=abc\n\n');
});
```

In `describe('INI key placement')`:

```ts
it('writes the panel\'s MOTD over both copies\' lines, the reported bug', () => {
  jest.mocked(getInstanceConfigDir).mockReturnValueOnce('RUNTIME');
  jest.mocked(isInstanceIsolated).mockReturnValueOnce(true);
  existing[GUS] = '[MessageOfTheDay]\nMessage=New\nDuration=30\nMessage=Old\n';
  existing['RUNTIME/GameUserSettings.ini'] = '[MessageOfTheDay]\nMessage=Old\nDuration=30\n';

  service.writeArkConfigFiles('INSTANCE_DIR', { motdMessage: 'New', motdDuration: 30 }, 'a1');

  expect(writes[GUS]).toBe('[MessageOfTheDay]\nMessage=New\nDuration=30\n\n');
  expect(writes['RUNTIME/GameUserSettings.ini']).toBe(writes[GUS]);
});

it('removes the MOTD once its message is cleared', () => {
  existing[GUS] = '[MessageOfTheDay]\nMessage=Old\nDuration=30\n';
  service.writeArkConfigFiles('INSTANCE_DIR', { motdMessage: '' }, 'bad id');
  expect(writes[GUS]).toBe('');
});

it('keeps MOTD lines as custom while the config has no MOTD', () => {
  existing[GUS] = '[MessageOfTheDay]\nMessage=Hand\n';
  service.writeArkConfigFiles('INSTANCE_DIR', {}, 'bad id');
  expect(writes[GUS]).toBe('[MessageOfTheDay]\nMessage=Hand\n\n');
});

it('keeps Message and Duration lines of other sections', () => {
  existing[GUS] = '[Custom]\nMessage=keep\nDuration=5\n';
  service.writeArkConfigFiles('INSTANCE_DIR', { motdMessage: 'Hi' }, 'bad id');
  expect(writes[GUS]).toBe('[MessageOfTheDay]\nMessage=Hi\n\n[Custom]\nMessage=keep\nDuration=5\n\n');
});
```

In `describe('parseIniToConfig')` / `describe('readIniSettings')`:

```ts
it('reads the MOTD from GameUserSettings.ini only', () => {
  const ini = '[MessageOfTheDay]\nMessage=Hi\\nthere\nDuration=30';
  expect(service.parseIniToConfig('GameUserSettings.ini', ini)).toEqual({ motdMessage: 'Hi\nthere', motdDuration: 30 });
  expect(service.parseIniToConfig('Game.ini', ini)).toEqual({});
});

it('reports Message lines outside [MessageOfTheDay] as unmapped, and the MOTD as mapped', () => {
  const { config, unmapped } = service.readIniSettings('[ServerSettings]\nMessage=x\n[MessageOfTheDay]\nMessage=12345');
  expect(config).toEqual({ motdMessage: '12345' });
  expect(unmapped).toEqual(['ServerSettings: Message']);
});
```

- [ ] **Step 5: Run them to verify they fail**

Run: `npx jest --config jest.electron.config.js electron/services/ark-config.service.test.ts -t "MOTD|Message"`
Expected: FAIL (no `[MessageOfTheDay]` written; MOTD not read).

- [ ] **Step 6: Implement in `electron/services/ark-config.service.ts`**

- `managedSections`: when `motdMessage` is a non-empty string, add `Message=${iniValue(encodeMotdMessage(motdMessage))}` to `MOTD_SECTION`, then `Duration=${motdDuration}` when it is a finite number > 0. Add after the mod-settings loop so the section comes last among the managed ones.
- `buildManagedKeySet`: when `config.motdMessage !== undefined || config.motdDuration !== undefined`, add `'[messageoftheday]/message'` and `'[messageoftheday]/duration'`.
- `collectUnmappedLines`: a line is managed when `managedKeys.has(key) || managedKeys.has(`${currentSection}/${key}`)` (both lowercased). A key never starts with `[`, so the two forms cannot collide.
- `readIniSettings`: when `!filename || filename === 'GameUserSettings.ini'`, skip `message`/`duration` lines whose section is `MessageOfTheDay` (case-insensitive) in the loop, and merge `readMotdFromIni(content)` into the returned config. Elsewhere those lines stay unmapped.
- Add the two properties to `InstanceConfig` and `ServerInstance`.

- [ ] **Step 7: Run the service and utils tests**

Run: `npx jest --config jest.electron.config.js electron/services/ark-config.service.test.ts electron/utils/ark/motd.utils.test.ts`
Expected: PASS.

---

### Task 3: Show an existing MOTD in the fields

**Files:**
- Modify: `electron/utils/ark/instance.utils.ts` (`readInstanceConfig`, ~line 53)
- Test: `electron/utils/ark/instance.utils.test.ts` (the `getInstance` describe)

**Interfaces:**
- Consumes: `readMotdFromIni(content: string): MotdSettings` from Task 2.
- Produces: `getInstance`/`getAllInstances` return `motdMessage`/`motdDuration` read from `<instanceDir>/Config/WindowsServer/GameUserSettings.ini` when config.json has neither.

- [ ] **Step 1: Write the failing tests**

```ts
describe('an MOTD from before the MOTD fields', () => {
  const gus = `${mockInstancesBaseDir}/test-instance-1/Config/WindowsServer/GameUserSettings.ini`;
  const files = (config: object, ini?: string) => mockedFs.readFileSync.mockImplementation(((p: string) => {
    if (String(p).endsWith('config.json')) return JSON.stringify(config);
    if (String(p) === gus && ini !== undefined) return ini;
    throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
  }) as any);

  beforeEach(() => mockedFs.existsSync.mockReturnValue(true));

  // The old merge left the panel's edit first and ARK's stale line after it.
  it('is read from the panel\'s GameUserSettings.ini when the config has none', () => {
    files({ name: 'One' }, '[MessageOfTheDay]\nMessage=New\nDuration=30\nMessage=Old\n');
    expect(getInstance('test-instance-1')).toEqual({ id: 'test-instance-1', name: 'One', motdMessage: 'New', motdDuration: 30 });
  });

  it('gives way to the config\'s MOTD, even an empty one', () => {
    files({ name: 'One', motdMessage: '' }, '[MessageOfTheDay]\nMessage=Old\n');
    expect(getInstance('test-instance-1')).toEqual({ id: 'test-instance-1', name: 'One', motdMessage: '' });
    expect(mockedFs.readFileSync).not.toHaveBeenCalledWith(gus, 'utf8');
  });

  it('is left out when the INI file is missing', () => {
    files({ name: 'One' });
    expect(getInstance('test-instance-1')).toEqual({ id: 'test-instance-1', name: 'One' });
  });
});
```

Adjust `gus` to whatever `getInstanceDir('test-instance-1')` returns in this file's setup if `mockInstancesBaseDir` is not it.

- [ ] **Step 2: Run them to verify they fail**

Run: `npx jest --config jest.electron.config.js electron/utils/ark/instance.utils.test.ts -t "MOTD"`
Expected: the first FAILS (no MOTD fields); the others pass.

- [ ] **Step 3: Implement `readExistingMotd(id: string): MotdSettings` in `instance.utils.ts`**

Reads the path above as UTF-8 with a leading BOM removed, returns `readMotdFromIni` of it, and returns `{}` on any error (a missing or unreadable file shows no MOTD; the start then keeps the lines as custom). `readInstanceConfig` calls it after the `TEXT_FIELDS` loop when `config.motdMessage === undefined && config.motdDuration === undefined`, and `Object.assign`s the result.

- [ ] **Step 4: Run the instance utils tests**

Run: `npx jest --config jest.electron.config.js electron/utils/ark/instance.utils.test.ts`
Expected: PASS, the user's uncommitted tests included.

---

### Task 4: MOTD fields on the General tab

**Files:**
- Modify: `src/assets/advanced-settings-meta.json` (after the `launchParameters` entry, line 21)
- Modify: `src/app/components/server-settings/tabs/general-tab/general-tab.component.html` (the `#defaultField` template)
- Modify: `src/app/components/server-settings/copy-config-dialog/copy-config-dialog.component.ts` (`CATEGORY_KEYS.general`)
- Test: `src/app/components/server-settings/tabs/general-tab/general-tab.component.spec.ts`

**Interfaces:**
- Consumes: `motdMessage`/`motdDuration` on `ServerInstance` (Task 2).
- Produces: field type `'textarea'` in the General tab.

- [ ] **Step 1: Write the failing spec**

```ts
describe('a textarea field', () => {
  beforeEach(() => {
    component.generalFields = [{ tab: 'general', key: 'motdMessage', label: 'Message of the Day', type: 'textarea', description: '' }];
    component.serverInstance = { motdMessage: 'Hi\nthere' };
  });

  it('shows the value on several lines and saves on blur', async () => {
    const saves: void[] = [];
    component.saveSettings.subscribe(() => saves.push(undefined));
    fixture.detectChanges();
    await fixture.whenStable();
    const box = (fixture.nativeElement as HTMLElement).querySelector('textarea') as HTMLTextAreaElement;

    expect(box.value).toBe('Hi\nthere');
    box.dispatchEvent(new Event('blur'));
    expect(saves.length).toBe(1);
  });

  it('is disabled while the settings are locked', async () => {
    component.isLocked = true;
    fixture.detectChanges();
    await fixture.whenStable();
    expect(((fixture.nativeElement as HTMLElement).querySelector('textarea') as HTMLTextAreaElement).disabled).toBeTrue();
  });
});
```

Use the component's real output name if it is not `saveSettings`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npx ng test --watch=false --include src/app/components/server-settings/tabs/general-tab/general-tab.component.spec.ts`
Expected: FAIL, no `textarea`.

- [ ] **Step 3: Implement**

- Template: next to the `text` input, `<textarea *ngIf="field.type === 'textarea'" class="form-control input" rows="4" ...>`, bound and saved exactly as the `text` input is (`[(ngModel)]`, `(blur)` save and validate, `[disabled]="isLocked"`).
- Meta, two entries, no `default` (a default would make new servers manage an MOTD they never set):
  `{ "tab": "general", "label": "Message of the Day", "key": "motdMessage", "type": "textarea", "description": "Shown to players when they join. Leave empty for no message." },`
  `{ "tab": "general", "label": "Message Duration (seconds)", "key": "motdDuration", "type": "number", "min": 1, "description": "How long the message of the day stays on screen." },`
- Copy dialog: append `'motdMessage', 'motdDuration'` to `CATEGORY_KEYS.general`.

- [ ] **Step 4: Run the spec**

Run: same as Step 2. Expected: PASS.

---

### Task 5: Verify

- [ ] **Step 1:** `npx jest --config jest.electron.config.js electron/services electron/utils` and expect PASS, apart from the known `tar` failures (see memory note). Run `main.test.ts` separately if needed; it does not exit on its own.
- [ ] **Step 2:** `npx tsc -p tsconfig.electron.json --noEmit` and `npx tsc -p tsconfig.app.json --noEmit` and expect no new errors.
- [ ] **Step 3:** `npx ng test --watch=false --include "src/app/components/server-settings/**/*.spec.ts"` and expect PASS.
- [ ] **Step 4:** `git diff --stat` and confirm no whole-file diffs in files this plan touched (line endings kept).
