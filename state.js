/* The single in-memory app state (open tabs + view settings). */
export const S = { tabs: [], cur: 0, zoom: 100, wrap: true, status: true, theme: 'win11' };
export const cur = () => S.tabs[S.cur];
export const ta = () => cur().ta;
