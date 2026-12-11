/**
 * Whispo product media gallery (snippets/media-gallery.liquid → <media-gallery>).
 *
 * The slides are a horizontal scroll-snap track, so swiping, trackpads and keyboards scroll natively; this
 * script keeps the rest in step with it:
 *   - the visible slide is tracked (IntersectionObserver) → [data-active] slide, aria-current thumbnail,
 *     dots and the "2 / 5" counter; videos and 3D models on other slides are paused;
 *   - thumbnails, arrows and showMedia(id) (variant change) scroll the track to a slide;
 *   - grid layouts (grid, grid_equal, stacked → [data-stack]) show every slide on desktop; a variant change
 *     then moves its image first;
 *   - zoom: a click on an image opens the full-screen viewer (<dialog>) at that image: one image at a time,
 *     arrows / arrow keys / swipe move, a click zooms in where it lands and the pointer pans, another click
 *     zooms out;
 *   - 3D models: loads Shopify's model viewer UI and XR ("View in your space") when the product has models.
 */
import { Component } from '@whispo/component';
import { openDialog } from '@whispo/dialog';
import { prefersReducedMotion } from '@whispo/utilities';

const DESKTOP = window.matchMedia('(min-width: 990px)');

class MediaGallery extends Component {
  #index = 0;

  /** @type {IntersectionObserver | null} */
  #observer = null;

  setup() {
    const { track, previous, next, viewer } = this.refs;
    if (!track) return;

    this.#observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting && entry.intersectionRatio > 0.6);
        if (!visible.length) return;
        const slide = /** @type {HTMLElement} */ (visible[0].target);
        this.#setActive(this.#slides().indexOf(slide));
      },
      { root: track, threshold: [0.6, 0.9] }
    );
    this.#slides().forEach((slide) => this.#observer?.observe(slide));

    if (previous) this.on('click', () => this.go(this.#index - 1), { target: previous });
    if (next) this.on('click', () => this.go(this.#index + 1), { target: next });
    this.on('click', '[data-ref="thumb[]"]', (_event, thumb) => this.go(Number(/** @type {HTMLElement} */ (thumb).dataset.index)));

    if (viewer) {
      this.on('click', '[data-zoom-index]', (_event, button) => this.#openViewer(Number(/** @type {HTMLElement} */ (button).dataset.zoomIndex)));
      this.#setupViewer(viewer);
    }

    this.#setupModels();
  }

  teardown() {
    this.#observer?.disconnect();
  }

  /** @returns {HTMLElement[]} */
  #slides() {
    return this.refs.slide || [];
  }

  get #isGrid() {
    return this.hasAttribute('data-stack') && DESKTOP.matches;
  }

  /**
   * Scroll to a slide.
   * @param {number} index
   * @param {boolean} [instant]
   */
  go(index, instant = false) {
    const slides = this.#slides();
    if (!slides.length) return;
    const target = (index + slides.length) % slides.length;
    const slide = slides[target];
    if (this.#isGrid) {
      this.#setActive(target);
      return;
    }
    const { track } = this.refs;
    track.scrollTo({
      left: slide.offsetLeft - track.offsetLeft,
      behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth',
    });
    this.#setActive(target);
  }

  /**
   * Show a media item (used when the variant changes).
   * @param {string | number} mediaId
   */
  showMedia(mediaId) {
    const slides = this.#slides();
    const index = slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
    if (index < 0) return;
    if (this.#isGrid && index > 0) {
      // Grid: move the variant's media to the top, as on page load
      const slide = slides[index];
      this.refs.track.prepend(slide);
      this.refresh();
      this.#setActive(0);
      return;
    }
    this.go(index, true);
  }

  /** @param {number} index */
  #setActive(index) {
    if (index < 0) return;
    this.#index = index;
    const slides = this.#slides();
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.toggleAttribute('data-active', active);
      if (!active) this.#pause(slide);
    });
    (this.refs.thumb || []).forEach((/** @type {HTMLElement} */ thumb, /** @type {number} */ i) => {
      if (i === index) {
        thumb.setAttribute('aria-current', 'true');
        this.#revealThumb(thumb);
      } else {
        thumb.removeAttribute('aria-current');
      }
    });
    this.querySelectorAll('.media-gallery__dot').forEach((dot, i) => dot.toggleAttribute('data-active', i === index));
    if (this.refs.current) this.refs.current.textContent = String(index + 1);
  }

  /**
   * Keep the active thumbnail in view by scrolling the thumbnail strip only. scrollIntoView would also
   * scroll the page, which pulled the window down to a gallery further down the page on load.
   * @param {HTMLElement} thumb
   */
  #revealThumb(thumb) {
    const list = this.refs.thumbs;
    if (!(list instanceof HTMLElement)) return;
    const box = list.getBoundingClientRect();
    const item = thumb.getBoundingClientRect();
    let left = 0;
    let top = 0;
    if (item.left < box.left) left = item.left - box.left;
    else if (item.right > box.right) left = item.right - box.right;
    if (item.top < box.top) top = item.top - box.top;
    else if (item.bottom > box.bottom) top = item.bottom - box.bottom;
    if (left || top) list.scrollBy({ left, top, behavior: 'auto' });
  }

  /** @param {HTMLElement} slide */
  #pause(slide) {
    slide.querySelectorAll('video').forEach((video) => video.pause());
    slide.querySelectorAll('iframe').forEach((iframe) => {
      // YouTube and Vimeo both accept these messages
      iframe.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
      iframe.contentWindow?.postMessage('{"method":"pause"}', '*');
    });
    slide.querySelectorAll('model-viewer').forEach((model) => /** @type {any} */ (model).pause?.());
  }

  /* ---------- Zoom viewer: one image at a time; arrows, keys and swipe move; click zooms and the pointer pans ---------- */

  #viewerIndex = 0;

  /** @returns {HTMLElement[]} */
  #viewerItems() {
    return [...this.refs.viewer.querySelectorAll('.media-viewer__item')];
  }

  /** @param {number} index slide index of the clicked image */
  #openViewer(index) {
    const { viewer } = this.refs;
    openDialog(viewer);
    const items = this.#viewerItems();
    const position = Math.max(0, items.findIndex((item) => item.dataset.viewerIndex === String(index)));
    window.requestAnimationFrame(() => this.#viewerGo(position, true));
  }

  /**
   * @param {number} position
   * @param {boolean} [instant]
   */
  #viewerGo(position, instant = false) {
    const items = this.#viewerItems();
    if (!items.length) return;
    const target = (position + items.length) % items.length;
    const list = /** @type {HTMLElement} */ (this.refs.viewer.querySelector('[data-viewer-list]'));
    this.#unzoom();
    list.scrollTo({ left: items[target].offsetLeft - list.offsetLeft, behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth' });
    this.#setViewerIndex(target);
  }

  /** @param {number} position */
  #setViewerIndex(position) {
    this.#viewerIndex = position;
    const current = this.refs.viewer.querySelector('[data-viewer-current]');
    if (current) current.textContent = String(position + 1);
  }

  #unzoom() {
    const { viewer } = this.refs;
    viewer.removeAttribute('data-zoomed');
    viewer.querySelectorAll('.media-viewer__item[data-zoomed]').forEach((item) => item.removeAttribute('data-zoomed'));
  }

  /**
   * Point the zoom at the pointer: transform-origin follows it, which pans the enlarged image.
   * @param {HTMLElement} item
   * @param {PointerEvent | MouseEvent} event
   */
  #panTo(item, event) {
    const image = item.querySelector('img');
    if (!image) return;
    // Measure the unscaled layout box (offset* ignore transforms; the item is the offset parent), so moving
    // the origin never moves the box being measured
    const box = item.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((event.clientX - box.left - image.offsetLeft) / image.offsetWidth) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - box.top - image.offsetTop) / image.offsetHeight) * 100));
    image.style.transformOrigin = `${x}% ${y}%`;
  }

  /** @param {HTMLElement} viewer */
  #setupViewer(viewer) {
    const list = viewer.querySelector('[data-viewer-list]');
    if (!(list instanceof HTMLElement)) return;

    this.on('click', '[data-viewer-step]', (_event, button) => {
      this.#viewerGo(this.#viewerIndex + Number(/** @type {HTMLElement} */ (button).dataset.viewerStep));
    });

    this.on(
      'keydown',
      (/** @type {KeyboardEvent} */ event) => {
        if (event.key === 'ArrowRight') this.#viewerGo(this.#viewerIndex + 1);
        else if (event.key === 'ArrowLeft') this.#viewerGo(this.#viewerIndex - 1);
        else return;
        event.preventDefault();
      },
      { target: viewer }
    );

    // Swipe or trackpad scrolling: keep the counter in step
    let frame = 0;
    this.on(
      'scroll',
      () => {
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => {
          const position = Math.round(list.scrollLeft / Math.max(1, list.clientWidth));
          if (position !== this.#viewerIndex) {
            this.#unzoom();
            this.#setViewerIndex(position);
          }
        });
      },
      { target: list, passive: true }
    );

    this.on('click', '.media-viewer__image', (/** @type {MouseEvent} */ event, image) => {
      const item = /** @type {HTMLElement} */ (image.closest('.media-viewer__item'));
      if (item.hasAttribute('data-zoomed')) {
        this.#unzoom();
        return;
      }
      this.#panTo(item, event);
      item.setAttribute('data-zoomed', '');
      viewer.setAttribute('data-zoomed', '');
    });

    this.on(
      'pointermove',
      (/** @type {PointerEvent} */ event) => {
        const item = /** @type {HTMLElement | null} */ (/** @type {Element} */ (event.target).closest?.('.media-viewer__item[data-zoomed]'));
        if (item) this.#panTo(item, event);
      },
      { target: list }
    );

    this.on('close', () => this.#unzoom(), { target: viewer });
  }

  #setupModels() {
    const data = this.parentElement?.querySelector('[data-product-models]') || this.querySelector('[data-product-models]');
    if (!data || !window.Shopify?.loadFeatures) return;
    const models = JSON.parse(data.textContent || '[]');
    window.Shopify.loadFeatures([
      {
        name: 'shopify-xr',
        version: '1.0',
        onLoad: (error) => {
          if (error || !window.ShopifyXR) return;
          window.ShopifyXR.addModels(models);
          window.ShopifyXR.setupXRElements();
        },
      },
      {
        name: 'model-viewer-ui',
        version: '1.0',
        onLoad: (error) => {
          if (error || !window.Shopify?.ModelViewerUI) return;
          this.querySelectorAll('model-viewer').forEach((element) => new window.Shopify.ModelViewerUI(element));
        },
      },
    ]);
  }
}

Component.define('media-gallery', MediaGallery);
