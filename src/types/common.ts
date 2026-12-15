export type UserRole = 'student' | 'editor' | 'admin' | 'super_admin';

export type ThemeMode = 'light' | 'dark';

export interface NavItem {
  label: string;
  to: string;
  icon?: string;
}
