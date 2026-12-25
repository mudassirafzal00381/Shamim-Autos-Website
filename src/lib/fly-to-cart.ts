import { flight, calmMotion, play, savesData } from '@/lib/motion';

const visibleCart = () =>
  [...document.querySelectorAll<HTMLElement>('[data-cart-icon]')].find(
    (icon) => icon.getClientRects().length > 0,
  );

/**
 * Sends a copy of the product picture to the cart icon, then bounces the icon.
 * Transform and opacity only. Does nothing for people who asked for less motion or data.
 */
export async function flyToCart(from: Element | null | undefined): Promise<void> {
  const picture = from?.closest('[data-fly-root]')?.querySelector('img');
  const cart = visibleCart();
  if (!cart || calmMotion() || savesData()) return;

  const start = picture?.getBoundingClientRect();
  // Pictures scrolled out of view have nowhere sensible to fly from.
  if (picture && start && start.width > 0 && start.bottom > 0 && start.top < window.innerHeight) {
    const end = cart.getBoundingClientRect();
    const size = Math.min(start.width, start.height, 220);
    const copy = document.createElement('img');
    copy.src = picture.currentSrc || picture.src;
    copy.alt = '';
    copy.setAttribute('aria-hidden', 'true');
    Object.assign(copy.style, {
      position: 'fixed',
      left: `${start.left + (start.width - size) / 2}px`,
      top: `${start.top + (start.height - size) / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      objectFit: 'cover',
      borderRadius: '12px',
      pointerEvents: 'none',
      zIndex: 'var(--z-toast)',
    });
    document.body.append(copy);
    await play(
      copy,
      flight(
        end.left + end.width / 2 - (start.left + start.width / 2),
        end.top + end.height / 2 - (start.top + start.height / 2),
      ),
    );
    copy.remove();
  }
  void play(cart, 'catch');
}
