/** Where to go after signing in: only a page of this site. ⚠️ `//elsewhere` and `/\elsewhere` are other sites to a browser. */
export const safeNext = (v: string | string[] | undefined, other = '/account') => { const s = Array.isArray(v) ? v[0] : v; return s && /^\/(?![/\\])[^\s\\]*$/.test(s) ? s : other; };
