/** Absolute link inside the app, correct under any deploy base path. */
export const appUrl = (path: string) =>
  `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

/** Opens the system share sheet, or copies the link where there is none.
 *  Resolves to a message to show, or null when nothing needs saying. */
export const shareLink = async (title: string, path: string): Promise<string | null> => {
  const url = appUrl(path);
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
    } catch {
      /* The person closed the share sheet. */
    }
    return null;
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'Link copied';
  } catch {
    return 'Could not copy the link';
  }
};
