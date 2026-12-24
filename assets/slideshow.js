/**
 * Whispo slideshow (sections/slideshow.liquid → <slideshow-component>).
 *
 *   - One slide visible at a time ([data-active]); previous / next, the progress bars and swipes change it.
 *   - Autoplay (data-autoplay, every data-speed ms) starts once the shopper scrolls, moves the pointer or presses
 *     a key, so the first slide stays the page's main (LCP) image; the active bar fills over that time.
 *     Pauses while hovered or focused and with the pause button; reduced motion starts paused. While paused,
 *     slide changes are announced (aria-live="polite").
 *   - Videos play only on the visible slide.
 *   - Until the shopper engages, the other slides are not rendered ([data-engaged]), so the first slide paints as
 *     early as it can. Each active slide's text animates in (CSS only, assets/section-slideshow.css); the image
 *     is the main (LCP) element and shows at once. [data-moved] marks that the slideshow has changed slide.
 *   - Theme editor: selecting a slide block shows it and pauses; deselecting resumes.
 *   - suspend() / resume(): another script can keep the current slide for a while (the product flying to New
 *     Arrivals, assets/slide-product-fly.js).
 */
import { Component } from '@whispo/component';
import { prefersReducedMotion } from '@whispo/utilities';

class SlideshowComponent extends Component {
  #index = 0;

  /** @type {number | undefined} */
  #timer;

  #userPaused = false;

  #holding = false;

  /** Held by another script (the product flying to New Arrivals, assets/slide-product-fly.js) */
  #suspended = false;

  /** @type {number | null} */
  #touchX = null;

  #touchY = 0;

  setup() {
    const { previous, next, pause, track } = this.refs;
    this.#index = Math.max(0, this.#slides().findIndex((slide) => slide.hasAttribute('data-active')));

    if (previous) this.on('click', () => this.go(this.#index - 1, true), { target: previous });
    if (next) this.on('click', () => this.go(this.#index + 1, true), { target: next });

    // Mouse: the left half of a slide shows a "previous" arrow cursor and the right half a "next" one (CSS reads
    // data-cursor); clicking there changes slide. Links and buttons inside the slide keep their own cursor.
    if (track && this.#slides().length > 1 && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const interactive = 'a, button, input, select, textarea, label, .slideshow__controls';
      const sideOf = (/** @type {PointerEvent | MouseEvent} */ event) => {
        const rect = track.getBoundingClientRect();
        return event.clientX < rect.left + rect.width / 2 ? 'prev' : 'next';
      };
      this.on('pointermove', (/** @type {PointerEvent} */ event) => {
        const overControl = event.target instanceof Element && event.target.closest(interactive);
        if (overControl) delete this.dataset.cursor;
        else this.dataset.cursor = sideOf(event);
      }, { target: track, passive: true });
      this.on('pointerleave', () => delete this.dataset.cursor, { target: track });
      this.on('click', (/** @type {MouseEvent} */ event) => {
        if (event.target instanceof Element && event.target.closest(interactive)) return;
        this.go(this.#index + (sideOf(event) === 'prev' ? -1 : 1), true);
      }, { target: track });
    }
    this.on('click', '[data-ref="bar[]"]', (_event, bar) => this.go(Number(/** @type {HTMLElement} */ (bar).dataset.index), true));
    if (pause) this.on('click', () => this.#setPaused(!this.#userPaused), { target: pause });

    const hold = (/** @type {boolean} */ on) => () => {
      this.#holding = on;
      this.#sync();
    };
    this.on('pointerenter', hold(true));
    this.on('pointerleave', hold(false));
    this.on('focusin', hold(true));
    this.on('focusout', (event) => {
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
      this.#holding = false;
      this.#sync();
    });

    // Swipe on touch screens
    if (track) {
      this.on('touchstart', (event) => {
        this.#touchX = event.touches[0].clientX;
        this.#touchY = event.touches[0].clientY;
      }, { target: track, passive: true });
      this.on('touchend', (event) => {
        if (this.#touchX === null) return;
        const delta = event.changedTouches[0].clientX - this.#touchX;
        const deltaY = event.changedTouches[0].clientY - this.#touchY;
        this.#touchX = null;
        // Scrolling the page at a slight angle is not a swipe
        if (Math.abs(delta) > 50 && Math.abs(delta) > Math.abs(deltaY)) this.go(this.#index + (delta < 0 ? 1 : -1), true);
      }, { target: track });
    }

    if (window.Shopify?.designMode) {
      this.on('shopify:block:select', (event) => {
        const index = this.#slides().indexOf(/** @type {HTMLElement} */ (event.target));
        if (index < 0) return;
        this.#setPaused(true);
        this.go(index);
      }, { target: document });
      this.on('shopify:block:deselect', () => this.#setPaused(false), { target: document });
    }

    if (!this.hasAttribute('data-autoplay') || prefersReducedMotion()) this.#userPaused = true;
    this.#updatePauseButton();
    this.#playVideos();

    // Autoplay starts once the shopper engages with the page (scroll, pointer, key), so the first slide stays
    // the page's main image while it loads. In the theme editor it starts right away.
    if (window.Shopify?.designMode) {
      this.#engage();
    } else {
      const engage = () => {
        if (this.#engaged) return;
        this.#engage();
        this.#sync(true);
      };
      for (const type of ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart']) {
        this.on(type, engage, { target: window, passive: true, once: true });
      }
    }
    this.#sync();
  }

  #engaged = false;

  /** The other slides render from now on (section-slideshow.css), so their media loads before autoplay needs it */
  #engage() {
    this.#engaged = true;
    this.setAttribute('data-engaged', '');
  }

  /** Keep the current slide (autoplay waits) until resume() */
  suspend() {
    if (this.#suspended) return;
    this.#suspended = true;
    this.#sync();
  }

  resume() {
    if (!this.#suspended) return;
    this.#suspended = false;
    this.#sync(true);
  }

  teardown() {
    window.clearTimeout(this.#timer);
  }

  /** @returns {HTMLElement[]} */
  #slides() {
    return this.refs.slide || [];
  }

  /**
   * @param {number} index
   * @param {boolean} [byUser]
   */
  go(index, byUser = false) {
    const slides = this.#slides();
    if (slides.length < 2) return;
    const target = (index + slides.length) % slides.length;
    if (!this.#engaged) this.#engage();
    // Slide text rises in from the first change on; the first slide's text shows at once on load (LCP)
    this.setAttribute('data-moved', '');
    slides.forEach((slide, i) => slide.toggleAttribute('data-active', i === target));
    (this.refs.bar || []).forEach((/** @type {HTMLElement} */ bar, /** @type {number} */ i) => {
      if (i === target) bar.setAttribute('aria-current', 'true');
      else bar.removeAttribute('aria-current');
    });
    this.#index = target;
    this.#playVideos();
    this.#sync(true);
    if (byUser) this.refs.track?.setAttribute('aria-live', 'polite');
  }

  #playVideos() {
    this.#slides().forEach((slide, i) => {
      slide.querySelectorAll('video').forEach((video) => {
        if (i === this.#index && !prefersReducedMotion()) video.play().catch(() => {});
        else video.pause();
      });
    });
  }

  /** @param {boolean} paused */
  #setPaused(paused) {
    this.#userPaused = paused;
    this.#updatePauseButton();
    this.#sync(true);
  }

  #updatePauseButton() {
    const { pause, pauseLabel } = this.refs;
    if (!pause) return;
    pause.setAttribute('aria-pressed', String(this.#userPaused));
    const label = this.#userPaused ? pause.dataset.labelPlay : pause.dataset.labelPause;
    if (pauseLabel && label) pauseLabel.textContent = label;
  }

  /** @param {boolean} [restart] */
  #sync(restart = false) {
    const playing =
      this.hasAttribute('data-autoplay') && this.#engaged && !this.#userPaused && !this.#holding && !this.#suspended;
    this.toggleAttribute('data-playing', playing);
    this.refs.track?.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (!playing) {
      window.clearTimeout(this.#timer);
      this.#timer = undefined;
      return;
    }
    if (this.#timer && !restart) return;
    window.clearTimeout(this.#timer);
    // Restart the bar animation
    const bar = (this.refs.bar || [])[this.#index];
    if (bar) {
      bar.removeAttribute('data-filling');
      void bar.offsetWidth;
      bar.setAttribute('data-filling', '');
    }
    this.#timer = window.setTimeout(() => this.go(this.#index + 1), Number(this.dataset.speed) || 6000);
  }
}

Component.define('slideshow-component', SlideshowComponent);
