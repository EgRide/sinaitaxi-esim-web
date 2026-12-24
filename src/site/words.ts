const names = new Intl.DisplayNames(['en'], { type: 'region' });
/** "Egypt" for "EG"; the code itself when it is not a country's. */
export const countryName = (code: string) => { try { return names.of(code) ?? code; } catch { return code; } };
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
