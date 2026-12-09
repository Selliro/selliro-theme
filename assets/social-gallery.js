/**
 * Whispo social gallery (sections/social-gallery.liquid), scrolling strip layout.
 * - The pause button stops and restarts the strip ([data-paused]) and keeps its label in step.
 * - The strip stops while the section is off screen ([data-offscreen]), so it doesn't keep the browser busy.
 * Hover and keyboard focus pause it through CSS alone.
 */
class SocialGallery extends HTMLElement {
  /** @type {IntersectionObserver | undefined} */
  #observer;

  connectedCallback() {
    const pause = this.querySelector('[data-ref="pause"]');
    pause?.addEventListener('click', () => this.#toggle());

    this.#observer = new IntersectionObserver(
      ([entry]) => this.toggleAttribute('data-offscreen', !entry?.isIntersecting),
      { rootMargin: '200px 0px' }
    );
    this.#observer.observe(this);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }

  #toggle() {
    const pause = /** @type {HTMLElement | null} */ (this.querySelector('[data-ref="pause"]'));
    const label = this.querySelector('[data-ref="pauseLabel"]');
    if (!pause) return;

    const paused = !this.hasAttribute('data-paused');
    this.toggleAttribute('data-paused', paused);
    pause.setAttribute('aria-pressed', String(paused));
    if (label) label.textContent = (paused ? pause.dataset.labelPlay : pause.dataset.labelPause) ?? '';
  }
}

if (!customElements.get('social-gallery')) customElements.define('social-gallery', SocialGallery);
