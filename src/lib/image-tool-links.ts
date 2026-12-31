import { getAvailableTools, getToolPagePath, type NavCategoryId } from '@/lib/platform-tools';
import { getNavCategory } from '@/lib/nav-categories';

/**
 * Cross-links at the bottom of the standalone video, image and QR tool pages:
 * the other tools of the page's own category, then a link to its hub.
 */
export function otherImageTools(self: string): { href: string; label: string }[] {
  const own = getAvailableTools().find((t) => getToolPagePath(t) === self || t.href === self);
  const category: NavCategoryId = own?.category ?? 'image';
  const siblings = getAvailableTools()
    .filter((t) => t.category === category && t.id !== own?.id)
    .map((t) => ({ href: t.href, label: t.navLabel }));
  const hub = getNavCategory(category);
  const share = { href: '/share-files', label: 'Send files to another device' };
  return hub.hubHref ? [...siblings, share, { href: hub.hubHref, label: `All ${hub.label.toLowerCase()} tools` }] : [...siblings, share];
}
