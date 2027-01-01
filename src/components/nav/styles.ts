/**
 * Shared navigation classes (spec section 4.1). Colours are written as explicit
 * hex values with `dark:` variants, so the global dark-theme remap rules in
 * globals.css (which target names like `bg-white` or `text-ink`) never apply here.
 */
export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B3FE4] dark:focus-visible:outline-[#A9A2FF]';

export const textPrimary = 'text-[#1B1A3A] dark:text-[#EEEDFF]';
export const textSecondary = 'text-[#5A5880] dark:text-[#B6B4DC]';
export const hoverFill =
  'hover:bg-[#F5F4FF] hover:text-[#4B3FE4] dark:hover:bg-white/[.06] dark:hover:text-[#A9A2FF]';
export const activeFill = 'bg-[#F5F4FF] text-[#4B3FE4] dark:bg-white/[.06] dark:text-[#A9A2FF]';
export const panelSurface =
  'bg-[#FFFFFF] dark:bg-[#17163A] border border-[#ECEBF8] dark:border-white/10 shadow-[0_24px_50px_-24px_rgba(27,26,58,.45)] dark:shadow-[0_24px_50px_-24px_rgba(0,0,0,.7)]';
export const panelMotion = 'pk-nav-panel';
export const brandLink = 'text-[#4B3FE4] dark:text-[#A9A2FF]';

/** Nav item in the desktop header row (menus, File sharing, Pricing): text only, brand colour when active. */
export const navItem =
  'inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-[8px] px-2 text-[15px] font-medium leading-none transition-colors duration-[120ms] xl:px-3 xl:text-[16px]';
export const navItemIdle = `${textPrimary} hover:text-[#4B3FE4] dark:hover:text-[#A9A2FF]`;
export const navItemActive = brandLink;
