import { getAvailableTools, getToolPagePath, type NavCategoryId } from '@/lib/platform-tools';
import { ESIGN_ACTIVE_PATHS, NAV_CATEGORIES } from '@/lib/nav-categories';

const SIZE_ROUTES = ['/compress-pdf-to', '/compress-video-to', '/compress-image-to'];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(prefix + '/');

export function isEsignActive(pathname: string): boolean {
  return ESIGN_ACTIVE_PATHS.some((p) => under(pathname, p));
}

export const SHARE_PATH = '/share-files';

/** File sharing has its own header link, so Tools stays inactive there. */
export function isShareActive(pathname: string): boolean {
  return under(pathname, SHARE_PATH);
}

/** Tools is active on /tools/*, every tool route and hub, /all-tools and the size routes (spec 4.6). */
export function isToolsActive(pathname: string): boolean {
  if (isEsignActive(pathname) || isShareActive(pathname)) return false;
  if (under(pathname, '/tools') || under(pathname, '/all-tools')) return true;
  if (SIZE_ROUTES.some((p) => under(pathname, p))) return true;
  if (NAV_CATEGORIES.some((c) => c.hubHref && under(pathname, c.hubHref))) return true;
  return getAvailableTools().some((t) => t.category !== 'esign' && under(pathname, getToolPagePath(t)));
}

/** The tool category of the current page, used as the Tools panel's default row. */
export function categoryForPath(pathname: string): NavCategoryId | null {
  const hub = NAV_CATEGORIES.find((c) => c.hubHref && c.hubHref !== '/tools' && under(pathname, c.hubHref));
  if (hub) return hub.id;
  if (under(pathname, '/compress-video-to')) return 'video';
  if (under(pathname, '/compress-image-to')) return 'image';
  if (under(pathname, '/compress-pdf-to') || under(pathname, '/tools')) return 'pdf';
  const tool = getAvailableTools().find((t) => t.category !== 'esign' && t.category !== 'share' && under(pathname, getToolPagePath(t)));
  return tool ? tool.category : null;
}
