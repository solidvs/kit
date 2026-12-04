import { describe, expect, it } from 'vitest';

import { navItemContains } from './nav-tree';
import type { NavItem } from './side-nav';

const agenda: NavItem = {
  id: 'agenda',
  label: 'Agenda',
  href: '/agenda',
  children: [
    { id: 'agenda-mine', label: 'Minha agenda', href: '/agenda' },
    {
      id: 'agenda-team',
      label: 'Equipe',
      href: '/agenda/equipe',
      children: [{ id: 'agenda-team-members', label: 'Membros', href: '/agenda/equipe/membros' }],
    },
  ],
};

describe('navItemContains', () => {
  it('finds the item itself and any descendant', () => {
    expect(navItemContains(agenda, 'agenda')).toBe(true);
    expect(navItemContains(agenda, 'agenda-mine')).toBe(true);
    expect(navItemContains(agenda, 'agenda-team-members')).toBe(true);
  });

  it('is false for another resource and for no selection', () => {
    expect(navItemContains(agenda, 'structure')).toBe(false);
    expect(navItemContains(agenda, undefined)).toBe(false);
  });
});
