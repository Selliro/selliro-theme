/**
 * Whispo — back to top button with scroll progress, and the footer zone (layout/theme.liquid).
 * Styles: assets/base.css §21.
 *
 *  - #BackToTop appears after 100px of scrolling (.active-progress). On phones, where it would cover buttons and text,
 *    it shows only while the shopper scrolls back up. Its ring fills as the page is
 *    scrolled. A click scrolls to the top (instantly for reduced motion) and moves focus to the main
 *    content, so keyboard users carry on from the top. It is only focusable while visible.
 *  - html[data-footer-zone] is set while the footer is on screen (the main content's bottom edge is above the
 *    bottom of the window). The footer has its own back to top link, so the button and the bottom blur
 *    (.blur-div) step aside there.
 */
const button = document.getElementById('BackToTop');
const path = button?.querySelector('.progress-wrap__ring path');

if (button && path instanceof SVGPathElement) {
  const length = path.getTotalLength();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let active = false;
  const phone = window.matchMedia('(max-width: 749px)');
  let lastTop = window.scrollY;
  let goingUp = false;

  path.style.strokeDasharray = `${length} ${length}`;
  path.style.strokeDashoffset = String(length);

  const update = () => {
    frame = 0;
    const top = window.scrollY;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(top / range, 1) : 0;
    path.style.strokeDashoffset = String(length * (1 - progress));

    // A few pixels either way don't count (a finger resting on the page, the browser bar moving)
    if (Math.abs(top - lastTop) > 8) {
      goingUp = top < lastTop;
      lastTop = top;
    }
    const shouldShow = top > 100 && (goingUp || !phone.matches);
    if (shouldShow !== active) {
      active = shouldShow;
      button.classList.toggle('active-progress', active);
      button.tabIndex = active ? 0 : -1;
    }
  };

  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  update();

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    document.getElementById('MainContent')?.focus({ preventScroll: true });
  });
}

/* Footer zone: the bottom of the main content has scrolled above the bottom of the window, so the footer is
   showing. (The footer is sticky behind the page for its reveal effect, so it can't be watched directly.) */
const main = document.getElementById('MainContent');
if (main) {
  let zoneFrame = 0;
  const updateZone = () => {
    zoneFrame = 0;
    const inZone = main.getBoundingClientRect().bottom < window.innerHeight - 1;
    document.documentElement.toggleAttribute('data-footer-zone', inZone);
  };
  const queueZone = () => {
    if (!zoneFrame) zoneFrame = requestAnimationFrame(updateZone);
  };
  window.addEventListener('scroll', queueZone, { passive: true });
  window.addEventListener('resize', queueZone, { passive: true });
  updateZone();
}
