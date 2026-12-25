/**
 * A tiny soft dark picture shown while a photo loads. One shared picture instead of one per photo: it costs
 * about 300 bytes, needs no image service, and matches the dark cards the photos sit on.
 */
const svg =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 6'><radialGradient id='g' cy='.4'><stop stop-color='#2a2f35'/><stop offset='1' stop-color='#0e1012'/></radialGradient><path fill='url(#g)' d='M0 0h8v6H0z'/></svg>";

export const BLUR = {
  placeholder: `data:image/svg+xml,${encodeURIComponent(svg)}`,
} as const;
