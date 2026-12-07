/**
 * Lightweight client-side router.
 * Every navbar section is now its own page with its own URL:
 *   /  /services  /about  /mission  /projects  /pricing  /contact
 * plus the dedicated /all-projects listing page.
 */

export type PageId =
  | 'home'
  | 'services'
  | 'about'
  | 'mission'
  | 'projects'
  | 'pricing'
  | 'contact'
  | 'all-projects';

/** Navbar order: Home → Services → About → Mission → Projects → Pricing → Contact */
export const NAV_PAGES: PageId[] = [
  'home', 'services', 'about', 'mission', 'projects', 'pricing', 'contact',
];

export const PAGE_META: Record<PageId, { path: string; label: string }> = {
  home: { path: '/', label: 'Home' },
  services: { path: '/services', label: 'Services' },
  about: { path: '/about', label: 'About' },
  mission: { path: '/mission', label: 'Mission' },
  projects: { path: '/projects', label: 'Projects' },
  pricing: { path: '/pricing', label: 'Pricing' },
  contact: { path: '/contact', label: 'Contact' },
  'all-projects': { path: '/all-projects', label: 'All Projects' },
};

export const ROUTE_CHANGE_EVENT = 'routechange';

function normalizePath(pathname: string) {
  const clean = pathname.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export function pageFromPath(pathname: string = window.location.pathname): PageId {
  const path = normalizePath(pathname);
  const match = (Object.keys(PAGE_META) as PageId[])
    .find(page => PAGE_META[page].path === path);
  return match ?? 'home';
}

/** Go to a page: updates the URL, notifies listeners and resets the scroll. */
export function navigate(page: PageId, options: { replace?: boolean } = {}) {
  const path = PAGE_META[page].path;

  if (window.location.pathname !== path || window.location.hash) {
    if (options.replace) window.history.replaceState({}, '', path);
    else window.history.pushState({}, '', path);
  }

  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT));
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

/**
 * Resolve the page for the current URL, covering:
 *   - legacy hash links from the old single-page build (/#projects, /#all-projects)
 *   - the GitHub Pages 404 fallback, which stores the requested path in
 *     sessionStorage before redirecting to the app shell
 */
export function resolveInitialPage(): PageId {
  try {
    const redirected = sessionStorage.getItem('wf-redirect');
    if (redirected) {
      sessionStorage.removeItem('wf-redirect');
      window.history.replaceState({}, '', redirected);
    }
  } catch {
    /* sessionStorage can be unavailable in private modes — ignore */
  }

  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw) {
    const key = (raw === 'fit' ? 'pricing' : raw) as PageId;
    if (PAGE_META[key]) {
      window.history.replaceState({}, '', PAGE_META[key].path);
      return key;
    }
  }

  return pageFromPath();
}

/** Kept for existing call sites — section IDs are page IDs now. */
export function navTo(page: string) {
  const key = (page === 'fit' ? 'pricing' : page) as PageId;
  navigate(PAGE_META[key] ? key : 'home');
}
