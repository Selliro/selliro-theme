/**
 * Whispo announcement bar (sections/announcement-bar.liquid → <announcement-bar>).
 *
 * data-style="slideshow"
 *   One announcement at a time ([data-active] on the visible slide). Previous / next buttons move by one.
 *   With data-autoplay it advances every data-speed ms; hover, keyboard focus inside the bar and the
 *   pause button stop it. Visitors who prefer reduced motion start paused. While paused, slide changes
 *   are announced (aria-live="polite"); while playing they are not, so screen readers aren't interrupted.
 *
 * data-style="marquee" (Carousel)
 *   The CSS animation moves two identical runs left by one run's width. A run must be at least as wide as the
 *   bar, or a gap opens at the end of every loop on wide screens, so this script repeats the announcements
 *   inside each run until it is (the repeats are hidden from assistive technology) and lengthens the
 *   animation by the same factor so the speed stays the same. It refills when the bar is resized. The
 *   optional pause button sets [data-paused] on the bar.
 *
 * Theme editor: selecting an announcement block shows it and pauses; deselecting resumes.
 */
import { Component } from '@whispo/component';
import { prefersReducedMotion } from '@whispo/utilities';

class AnnouncementBar extends Component {
  #index = 0;

  /** @type {number | undefined} */
  #timer;

  /** paused by the pause button (or reduced motion); hover / focus pauses are temporary */
  #userPaused = false;

  #hovering = false;

  #focused = false;

  /** Carousel: the announcements as rendered, and how many times they are repeated in each run */
  /** @type {Element[] | null} */
  #originals = null;

  #copies = 0;

  #baseDuration = 0;

  #fillFrame = 0;

  setup() {
    const { previous, next, pause } = this.refs;
    const slides = this.#slides();
    this.#index = Math.max(0, slides.findIndex((slide) => slide.hasAttribute('data-active')));

    if (pause) this.on('click', () => this.#setUserPaused(!this.#userPaused), { target: pause });

    if (this.dataset.style === 'marquee') {
      if (prefersReducedMotion()) this.#setUserPaused(true);
      this.#fillMarquee();
      const resize = new ResizeObserver(() => {
        if (!this.#fillFrame) {
          this.#fillFrame = requestAnimationFrame(() => {
            this.#fillFrame = 0;
            this.#fillMarquee();
          });
        }
      });
      if (this.refs.track) resize.observe(this.refs.track);
      this.signal.addEventListener('abort', () => resize.disconnect());
      return;
    }

    if (previous) this.on('click', () => this.go(this.#index - 1, true), { target: previous });
    if (next) this.on('click', () => this.go(this.#index + 1, true), { target: next });

    this.on('pointerenter', () => {
      this.#hovering = true;
      this.#sync();
    });
    this.on('pointerleave', () => {
      this.#hovering = false;
      this.#sync();
    });
    this.on('focusin', () => {
      this.#focused = true;
      this.#sync();
    });
    this.on('focusout', (event) => {
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
      this.#focused = false;
      this.#sync();
    });

    if (window.Shopify?.designMode) {
      this.on('shopify:block:select', (event) => {
        const index = slides.indexOf(/** @type {HTMLElement} */ (event.target));
        if (index < 0) return;
        this.#setUserPaused(true);
        this.go(index);
      }, { target: document });
      this.on('shopify:block:deselect', () => this.#setUserPaused(false), { target: document });
    }

    if (!this.hasAttribute('data-autoplay') || prefersReducedMotion()) this.#userPaused = true;
    this.#updatePauseButton();
    this.#sync();
  }

  teardown() {
    window.clearInterval(this.#timer);
  }

  /** Repeat the announcements in each run until one run is at least as wide as the bar */
  #fillMarquee() {
    const track = /** @type {HTMLElement | undefined} */ (this.refs.track);
    const runs = track ? track.querySelectorAll('.announcement-bar__run') : [];
    const [first, second] = /** @type {HTMLElement[]} */ (Array.from(runs));
    if (!track || !first || !second) return;

    if (!this.#originals) {
      this.#originals = Array.from(first.children);
      this.#baseDuration = parseFloat(getComputedStyle(this).getPropertyValue('--announcement-duration')) || 24;
    }

    // Width of one set of announcements, including the trailing gap
    first.replaceChildren(...this.#originals);
    const setWidth = first.getBoundingClientRect().width;
    if (!setWidth) return;
    const copies = Math.max(1, Math.ceil(track.clientWidth / setWidth));

    /** @param {Element} node */
    const hiddenCopy = (node) => {
      const copy = /** @type {HTMLElement} */ (node.cloneNode(true));
      copy.removeAttribute('data-ref');
      copy.removeAttribute('data-shopify-editor-block');
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      return copy;
    };

    for (let i = 1; i < copies; i++) first.append(...this.#originals.map(hiddenCopy));
    second.replaceChildren(...Array.from(first.children).map(hiddenCopy));

    if (copies !== this.#copies) {
      this.#copies = copies;
      this.style.setProperty('--announcement-duration', `${this.#baseDuration * copies}s`);
    }
  }

  /** @returns {HTMLElement[]} */
  #slides() {
    return this.refs.slide || [];
  }

  /**
   * @param {number} index
   * @param {boolean} [byUser] moved with the buttons: restart the timer
   */
  go(index, byUser = false) {
    const slides = this.#slides();
    if (!slides.length) return;
    const nextIndex = (index + slides.length) % slides.length;
    const current = slides[this.#index];
    const target = slides[nextIndex];
    const forward = index > this.#index;

    if (current && current !== target) {
      current.removeAttribute('data-active');
      current.dataset.leaving = forward ? 'up' : 'down';
      current.addEventListener('animationend', () => delete current.dataset.leaving, { once: true });
      window.setTimeout(() => delete current.dataset.leaving, 700);
    }
    target.dataset.direction = forward ? 'up' : 'down';
    target.toggleAttribute('data-active', true);
    this.#index = nextIndex;
    if (byUser) this.#sync(true);
  }

  /** @param {boolean} paused */
  #setUserPaused(paused) {
    this.#userPaused = paused;
    this.toggleAttribute('data-paused', paused);
    this.#updatePauseButton();
    this.#sync();
  }

  #updatePauseButton() {
    const { pause, pauseLabel } = this.refs;
    if (!pause) return;
    pause.setAttribute('aria-pressed', String(this.#userPaused));
    const label = this.#userPaused ? pause.dataset.labelPlay : pause.dataset.labelPause;
    if (pauseLabel && label) pauseLabel.textContent = label;
  }

  /** Start or stop the autoplay timer from the current state. @param {boolean} [restart] */
  #sync(restart = false) {
    if (this.dataset.style !== 'slideshow') return;
    const playing = this.hasAttribute('data-autoplay') && !this.#userPaused && !this.#hovering && !this.#focused;
    this.refs.track?.setAttribute('aria-live', playing ? 'off' : 'polite');

    if (!playing) {
      window.clearInterval(this.#timer);
      this.#timer = undefined;
      return;
    }
    if (this.#timer && !restart) return;
    window.clearInterval(this.#timer);
    const speed = Number(this.dataset.speed) || 5000;
    this.#timer = window.setInterval(() => this.go(this.#index + 1), speed);
  }
}

Component.define('announcement-bar', AnnouncementBar);
