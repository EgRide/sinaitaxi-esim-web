/** What to show when the service said no. Its own words where it has some; never an address or a code. */
export const said = (e: unknown) => { const m = e instanceof Error ? e.message : ''; return !m || e instanceof TypeError || /^(GET|POST) \/|^Failed to fetch|^Load failed/.test(m) ? 'We could not reach the eSIM service. No payment was taken. Check your connection and try again.' : m; };
export const isPaused = (m: string | null) => Boolean(m && /sales are (unavailable|paused|closed)/i.test(m));
