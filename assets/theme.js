/**
 * Whispo — global script (loaded on every page as a module from layout/theme.liquid).
 *
 *  - Swaps <html class="no-js"> for "js" (styles for no-JS fallbacks).
 *  - Scroll-in animation: elements with [data-animate] get .is-in once they reach the screen
 *    (styles in assets/base.css, section 12). Only when <html> has .animations-reveal, and not in the
 *    theme editor or for reduced motion. Add data-animate-order="1" … to stagger siblings.
 *  - Theme editor: newly loaded sections are animated in at once.
 *  - Loads the dialog behaviour (assets/dialog.js) used by every drawer and modal.
 *  - Muted looping videos marked video[data-autoplay-visible] download and play only near the screen and
 *    pause when they leave it (keeps the first screen fast); reduced motion keeps their still poster.
 *    Posters written as video[data-poster] are set only near the screen too.
 *  - Sections in <main> that are well away from the screen get [data-offscreen], which pauses every CSS
 *    animation inside them (assets/base.css): looping decorations (spinning badges, floating shapes, image
 *    shimmers) then cost nothing until the shopper scrolls near them.
 */
import { prefersReducedMotion } from '@whispo/utilities';
import '@whispo/dialog';

const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js');

const canAnimate = () =>
  root.classList.contains('animations-reveal') && !prefersReducedMotion() && !window.Shopify?.designMode;

/** @type {IntersectionObserver | null} */
let observer = null;

/** @param {ParentNode} scope */
function observeAnimations(scope = document) {
  const targets = /** @type {HTMLElement[]} */ (Array.from(scope.querySelectorAll('[data-animate]:not(.is-in)')));
  for (const el of targets) {
    if (el.dataset.animateOrder) el.style.setProperty('--animate-order', el.dataset.animateOrder);
  }
  if (!canAnimate() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }
  observer ||= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );
  targets.forEach((el) => observer?.observe(el));
}

observeAnimations();

document.addEventListener('shopify:section:load', (event) => {
  if (event.target instanceof Element) {
    event.target.querySelectorAll('[data-animate]').forEach((el) => el.classList.add('is-in'));
  }
});

/* --------------------------------------------------------------------------- lazy videos */
/** @type {IntersectionObserver | null} */
const videoObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = /** @type {HTMLVideoElement} */ (entry.target);
            if (entry.isIntersecting && !prefersReducedMotion()) {
              video.muted = true;
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          }
        },
        { rootMargin: '200px 0px' }
      )
    : null;

/**
 * Lazy posters: a browser downloads a video's poster image as soon as the page loads, even with preload="none".
 * Sections write the poster below the first screen as data-poster; it is set once the video nears the screen
 * (hidden slideshow slides only intersect once they are shown).
 * @param {HTMLVideoElement} video
 */
const showPoster = (video) => {
  if (video.dataset.poster) video.poster = video.dataset.poster;
  video.removeAttribute('data-poster');
};

/** @type {IntersectionObserver | null} */
const posterObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            showPoster(/** @type {HTMLVideoElement} */ (entry.target));
            posterObserver?.unobserve(entry.target);
          }
        },
        { rootMargin: '600px 0px' }
      )
    : null;

/** @param {ParentNode} scope */
function observeVideos(scope = document) {
  scope.querySelectorAll('video[data-poster]').forEach((video) => {
    if (posterObserver) posterObserver.observe(video);
    else showPoster(/** @type {HTMLVideoElement} */ (video));
  });
  scope.querySelectorAll('video[data-autoplay-visible]').forEach((video) => {
    if (videoObserver) videoObserver.observe(video);
    else if (!prefersReducedMotion()) /** @type {HTMLVideoElement} */ (video).play().catch(() => {});
  });
}

observeVideos();
document.addEventListener('shopify:section:load', (event) => {
  if (event.target instanceof Element) observeVideos(event.target);
});

/* ------------------------------------------------------------------ off-screen sections */
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
    },
    // Start animating a little before a section scrolls into view
    { rootMargin: '300px 0px' }
  );
  /** @param {ParentNode} scope */
  const observeSections = (scope) => {
    scope.querySelectorAll('main .shopify-section').forEach((section) => sectionObserver.observe(section));
  };
  observeSections(document);
  document.addEventListener('shopify:section:load', (event) => {
    const section = event.target;
    if (section instanceof Element && section.matches('main .shopify-section')) sectionObserver.observe(section);
  });
}
