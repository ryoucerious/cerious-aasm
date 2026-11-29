/** A CurseForge project ID, or the dev build of one, which ARK loads as "<id>-dev". */
const MOD_ID = /^\d+(-dev)?$/i;

export const MOD_ID_HINT = 'Mod ID must be a numeric CurseForge ID (e.g. 731604991), or 731604991-dev for the dev build of a mod. Copy it from the CurseForge website.';

/** The ID as ARK expects it, or null when it is neither a CurseForge ID nor a dev build of one. */
export function normalizeModId(input: string | null | undefined): string | null {
  const id = (input ?? '').trim();
  return MOD_ID.test(id) ? id.toLowerCase() : null;
}
