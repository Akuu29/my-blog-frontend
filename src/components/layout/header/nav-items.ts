export type NavItem = {
  label: string;
  to: string;
  // Path prefixes that mark this item as the current location
  activePrefixes: Array<string>;
  requiresLogin: boolean;
};

export const NAV_ITEMS: Array<NavItem> = [
  { label: 'Articles', to: '/articles', activePrefixes: ['/articles', '/article/'], requiresLogin: false },
  { label: 'My Articles', to: '/myarticles', activePrefixes: ['/myarticles'], requiresLogin: true },
  { label: 'Write', to: '/editor', activePrefixes: ['/editor'], requiresLogin: true },
];

export const isNavItemActive = (item: NavItem, pathname: string) =>
  item.activePrefixes.some((prefix) => pathname.startsWith(prefix));
