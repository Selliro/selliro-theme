/**
 * Whispo — custom cursor (Theme settings → Animations → Show custom cursor; styles in assets/custom-cursor.css).
 *
 * A ring and a dot follow the mouse with a little lag. They grow over links, buttons and form fields and
 * shrink while the mouse button is down. The normal cursor stays visible, so nothing depends on this.
 *
 *  - Only for a mouse (hover and fine pointer); never on touch screens or for visitors who prefer reduced
 *    motion.
 *  - Hidden while the pointer is over an open dialog (drawers, quick view, search): those sit in the browser's
 *    top layer, above anything the page can draw.
 *  - The animation loop stops once the ring has caught up, so an idle page does no work.
 */

const canRun =
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canRun) {
  const interactive = 'a, button, input, select, textarea, label, summary, [role="button"], [tabindex]:not([tabindex="-1"])';

  /** @param {string} modifier */
  const create = (modifier) => {
    const element = document.createElement('div');
    element.className = `cursor-follower cursor-follower--${modifier} is-hidden`;
    element.setAttribute('aria-hidden', 'true');
    document.body.append(element);
    return element;
  };
  const ring = create('ring');
  const dot = create('dot');

  const target = { x: 0, y: 0 };
  const ringPosition = { x: 0, y: 0 };
  const dotPosition = { x: 0, y: 0 };
  let frame = 0;
  let started = false;

  /** @param {boolean} hidden */
  const setHidden = (hidden) => {
    ring.classList.toggle('is-hidden', hidden);
    dot.classList.toggle('is-hidden', hidden);
  };

  const step = () => {
    dotPosition.x += (target.x - dotPosition.x) * 0.38;
    dotPosition.y += (target.y - dotPosition.y) * 0.38;
    ringPosition.x += (target.x - ringPosition.x) * 0.18;
    ringPosition.y += (target.y - ringPosition.y) * 0.18;
    dot.style.translate = `${dotPosition.x}px ${dotPosition.y}px`;
    ring.style.translate = `${ringPosition.x}px ${ringPosition.y}px`;

    const settled = Math.abs(target.x - ringPosition.x) < 0.1 && Math.abs(target.y - ringPosition.y) < 0.1;
    frame = settled ? 0 : requestAnimationFrame(step);
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!started) {
        // First move: jump into place instead of sliding in from the corner
        Object.assign(ringPosition, target);
        Object.assign(dotPosition, target);
        started = true;
      }
      const element = event.target instanceof Element ? event.target : null;
      setHidden(Boolean(element?.closest('dialog[open]')));
      const hover = Boolean(element?.closest(interactive));
      ring.classList.toggle('is-hover', hover);
      dot.classList.toggle('is-hover', hover);
      if (!frame) frame = requestAnimationFrame(step);
    },
    { passive: true }
  );

  document.documentElement.addEventListener('mouseleave', () => setHidden(true));
  /** @param {boolean} pressed */
  const setPressed = (pressed) => {
    ring.classList.toggle('is-press', pressed);
    dot.classList.toggle('is-press', pressed);
  };
  document.addEventListener('pointerdown', () => setPressed(true));
  document.addEventListener('pointerup', () => setPressed(false));
  window.addEventListener('blur', () => setHidden(true));
}
