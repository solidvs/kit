import { createContext, useContext } from 'react';

/** The system the page belongs to, as the portal gave it to `AppShell`. */
export type SystemInfo = { name: string; homeHref: string };

export const SystemContext = createContext<SystemInfo | null>(null);

/** The system's name and home, or null outside an `AppShell`. */
export function useSystem(): SystemInfo | null {
  return useContext(SystemContext);
}
