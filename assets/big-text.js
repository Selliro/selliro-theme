/**
 * Whispo big text (sections/big-text.liquid).
 * - Sizes the line so it fills the width exactly; again when the width changes or the heading font arrives.
 * - [data-animate]: the text rises into place once, when it scrolls into view. Skipped in the theme editor
 *   and for reduced motion.
 */
import { prefersReducedMotion } from '@whispo/utilities';

/** Very short text stops growing at this share of the screen height */
const MAX_HEIGHT = 0.7;

class BigText extends HTMLElement {
  /** @type {ResizeObserver | undefined} */
  #resize;

  /** @type {IntersectionObserver | undefined} */
  #view;

  #width = 0;

  connectedCallback() {
    this.#resize = new ResizeObserver(() => {
      if (this.clientWidth !== this.#width) this.#fit();
    });
    this.#resize.observe(this);
    document.fonts?.ready.then(() => this.#fit());

    if (!this.hasAttribute('data-animate') || window.Shopify?.designMode || prefersReducedMotion()) return;
    this.toggleAttribute('data-waiting', true);
    this.#view = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        this.removeAttribute('data-waiting');
        this.#view?.disconnect();
      },
      { threshold: 0.25 }
    );
    this.#view.observe(this);
  }

  disconnectedCallback() {
    this.#resize?.disconnect();
    this.#view?.disconnect();
  }

  #fit() {
    const text = this.querySelector('[data-big-text]');
    if (!text || !this.clientWidth) return;
    this.#width = this.clientWidth;
    const current = parseFloat(getComputedStyle(text).fontSize);
    const width = text.getBoundingClientRect().width;
    if (!width || !current) return;
    const size = Math.min((current * this.#width) / width, window.innerHeight * MAX_HEIGHT);
    this.style.setProperty('--big-text-size', `${size.toFixed(2)}px`);
  }
}

if (!customElements.get('big-text')) customElements.define('big-text', BigText);
