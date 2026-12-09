export interface NavItem {
  index: string;
  label: string;
  href: string;
}

export const navigation: NavItem[] = [
  { index: '00', label: 'Threshold', href: '/' },
  { index: '01', label: 'Systems', href: '/systems' },
];
