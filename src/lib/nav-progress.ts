export const NAV_START = 'sa-nav-start';

/** Shows the bar at the top until the address changes. Links do this by themselves. */
export const startProgress = () => window.dispatchEvent(new Event(NAV_START));
