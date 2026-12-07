/* Small DOM helpers shared by every module. */
export const $ = s => document.querySelector(s);
export const root = document.documentElement;
export const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
