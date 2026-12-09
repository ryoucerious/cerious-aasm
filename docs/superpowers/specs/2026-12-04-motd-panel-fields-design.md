# MOTD fields, and the panel's INI copy winning on start

## Why

An MOTD edited in Expert Mode while the server ran came back as the old one after a restart. On an
isolated server the panel merges unmanaged lines from two copies of each INI file at every start: its
own (`<instance>/Config/WindowsServer`) and the one ARK reads. Lines were de-duplicated only when
identical. ARK rewrites its copy of GameUserSettings.ini on shutdown from memory, so the edit lived in
the panel's copy and the old value in ARK's: both `Message=` lines were kept, ARK's last, and ARK
uses the last. Stopping first worked because nothing overwrote the edit. Settings no longer lock while
the server runs, which `writeIniFile`'s comment still assumes.

The user also wants the MOTD message and duration editable as ordinary panel fields.

## Goals

- An unmanaged setting edited in the panel while the server runs takes effect at the next start.
- MOTD message and duration are fields on the General tab, in sync with Expert Mode.
- An MOTD already in the INI is shown in the new fields.

## Non-goals

- Pushing a saved MOTD to the running server over RCON (`SetMessageOfTheDay`). It waits for the
  restart and is marked "Next restart" like other settings.
- Previewing ARK rich-text colour tags.

## Anti-goals

- Mixing lines of one setting from both copies, e.g. half of an `OverrideNamedEngramEntries` list
  from each.
- Treating `Message=` or `Duration=` in a section other than `[MessageOfTheDay]` as the MOTD.
- An existing MOTD disappearing, from the server or from the fields, on upgrade.

## Approaches (merge)

- **Panel's copy wins, per section and key (chosen by the user).** Simple and predictable: Expert
  Mode shows what runs. A hand edit to ARK's copy of a key the panel's copy also has is overwritten
  at the next start.
- **Whichever copy changed since the panel last wrote them.** Keeps those hand edits, at the cost of a
  snapshot of what each start wrote and more ways to go wrong. Not chosen.

MOTD fields: one sensible way, managed keys in the existing writer and reader; no alternatives weighed.

## Design

1. **Merge.** When collecting unmanaged lines from both copies, group by section and lowercased key.
   A key the panel's copy has in a section takes all its lines from that copy; ARK's lines for that
   key are dropped. Keys only in ARK's copy are kept. A server on the shared install already reads
   only the panel's copy; nothing changes there.
2. **Writer.** New config properties `motdMessage` (text) and `motdDuration` (seconds) are written to
   GameUserSettings.ini `[MessageOfTheDay]` as `Message=` and `Duration=`. Line breaks in the message
   are written as the two characters `\n`. An empty message writes no `[MessageOfTheDay]` lines. When
   either property is set on the config (even to ''), the panel manages that section's
   `Message`/`Duration` and drops custom lines for them; managed only in that section.
3. **Reader.** `readIniSettings` maps `Message`/`Duration` to those properties only under
   `[MessageOfTheDay]`, turning `\n` back into line breaks; Expert Mode saves update the fields.
   The message is read as text, never coerced to a number or boolean.
4. **Existing MOTD.** When a server's config has neither property, its MOTD is read from the panel's
   copy of GameUserSettings.ini (first `Message=`/`Duration=` under `[MessageOfTheDay]`, matching
   "panel's copy wins") and shown in the fields.
5. **UI.** General tab, after the server settings list: "Message of the Day" (multi-line box) and
   "Message Duration (seconds)", saved on blur like other fields.

## Left to the builder

- Where the existing-MOTD read happens (avoiding an import cycle between `instance.utils` and
  `ark-config.service`).
- Field descriptions and the textarea's size.
- Fixing `writeIniFile`'s stale comment about the editor being locked while running.
- The user's uncommitted changes in `ark-config.service.ts`, `instance.utils.ts` and
  `server.component.ts` stay as they are; each file keeps its line endings.
