import type { NavItem } from './side-nav';

/** Whether `item` or one of its descendants has the id `id`. */
export function navItemContains(item: NavItem, id: string | undefined): boolean {
  if (id === undefined) return false;
  return item.id === id || (item.children ?? []).some((child) => navItemContains(child, id));
}
