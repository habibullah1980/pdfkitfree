export const SHARE_PATH = '/share-files';

/** File sharing has its own header link, so no menu is active there. */
export function isShareActive(pathname: string): boolean {
  return pathname === SHARE_PATH || pathname.startsWith(SHARE_PATH + '/');
}
