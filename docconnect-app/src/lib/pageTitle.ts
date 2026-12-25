/** The title the server wrote for the address that was opened. Read before any
 *  page can change it. */
const GENERAL = 'DocConnect: doctors, serials and clinics in one place';
const opened = { path: location.pathname, title: document.title };

/** The server's own title wins on the page it was made for, because a site
 *  admin may have edited it. Everywhere else the page names itself. */
export const titleFor = (own: string, isEnglish: boolean) => (isEnglish && opened.path === location.pathname && opened.title !== GENERAL ? opened.title : own);
