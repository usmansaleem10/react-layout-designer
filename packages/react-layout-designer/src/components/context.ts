import { createContext, useContext } from 'react';

/**
 * Element inside the designer root that tooltips and menus portal into, so they
 * inherit the root's theme variables, `dir` and density instead of rendering at
 * the end of <body> unstyled.
 */
export const PortalContainerContext = createContext<HTMLElement | null>(null);

export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContainerContext);
}
