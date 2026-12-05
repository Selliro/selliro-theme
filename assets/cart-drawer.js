/**
 * Whispo cart drawer (snippets/cart-drawer.liquid → <cart-drawer>).
 *
 *   - The header's cart link ([data-cart-toggle]) opens the drawer instead of going to the cart page.
 *   - Adding to cart from a product form, quick add or "Pair it with" opens it (EVENTS.CART_UPDATED);
 *     the new content arrives with that event (assets/cart-items.js).
 *   - Close badge: outside the panel, a round white badge with a cross follows the pointer, showing that a
 *     click there closes the drawer (mouse and pen only; hidden over the panel and for reduced motion it
 *     simply appears without following).
 *   - Phones (below 750px, where assets/cart.css makes the drawer a bottom sheet): dragging the header or the
 *     grab handle down moves the sheet with the finger; letting go past a quarter of its height, or with a
 *     quick flick, closes it, otherwise it springs back. Buttons in the header still work as buttons.
 */
import { Component } from '@whispo/component';
import { closeDialog, openDialog } from '@whispo/dialog';
import { EVENTS, subscribe } from '@whispo/events';
import { prefersReducedMotion } from '@whispo/utilities';

const OPEN_ON = new Set(['product-form', 'quick-add', 'pair-with']);

class CartDrawer extends Component {
  get dialog() {
    return /** @type {HTMLDialogElement | null} */ (this.querySelector('dialog'));
  }

  setup() {
    this.on('click', (event) => {
      const toggle = event.target instanceof Element ? event.target.closest('[data-cart-toggle]') : null;
      if (!toggle) return;
      event.preventDefault();
      this.open(/** @type {HTMLElement} */ (toggle));
    }, { target: document });

    subscribe(EVENTS.CART_UPDATED, ({ source }) => {
      if (OPEN_ON.has(source)) {
        // Close a quick view first, so the drawer is the only dialog
        document.querySelectorAll('dialog.dialog[open]').forEach((dialog) => {
          if (dialog !== this.dialog) closeDialog(dialog);
        });
        this.open();
      }
    }, { signal: this.signal });

    this.#setupCursor();
    this.#setupSwipe();
  }

  /** @param {HTMLElement} [opener] */
  open(opener) {
    const dialog = this.dialog;
    if (!dialog) return;
    if (!dialog.open) openDialog(dialog, opener || document.querySelector('[data-cart-toggle]'));
  }

  #setupCursor() {
    const { panel, cursor } = this.refs;
    const dialog = this.dialog;
    if (!panel || !cursor || !dialog) return;

    const hide = () => cursor.removeAttribute('data-visible');
    this.on('pointermove', (event) => {
      const pointer = /** @type {PointerEvent} */ (event);
      if (pointer.pointerType === 'touch') return;
      const overPanel = pointer.target instanceof Node && panel.contains(pointer.target);
      if (overPanel || dialog.hasAttribute('data-closing')) {
        hide();
        return;
      }
      if (!prefersReducedMotion() || !cursor.hasAttribute('data-visible')) {
        cursor.style.translate = `${pointer.clientX}px ${pointer.clientY}px`;
      }
      cursor.toggleAttribute('data-visible', true);
    }, { target: dialog });
    this.on('pointerleave', hide, { target: dialog });
    this.on('pointerdown', hide, { target: dialog });
    this.on('close', hide, { target: dialog });
  }

  #setupSwipe() {
    const { panel } = this.refs;
    const dialog = this.dialog;
    if (!panel || !dialog) return;
    const sheet = window.matchMedia('(max-width: 749px)');

    let pointer = -1;
    let startY = 0;
    let startTime = 0;
    let distance = 0;

    const reset = () => {
      panel.style.removeProperty('translate');
      panel.style.removeProperty('transition');
    };

    this.on('pointerdown', (event) => {
      const down = /** @type {PointerEvent} */ (event);
      const target = down.target;
      if (!sheet.matches || down.pointerType === 'mouse' || pointer !== -1) return;
      if (!(target instanceof Element) || !target.closest('.cart-drawer__header, .cart-drawer__handle')) return;
      if (target.closest('button, a, input')) return;
      pointer = down.pointerId;
      startY = down.clientY;
      startTime = performance.now();
      distance = 0;
      panel.setPointerCapture(pointer);
      panel.style.transition = 'none';
    }, { target: panel });

    this.on('pointermove', (event) => {
      const move = /** @type {PointerEvent} */ (event);
      if (move.pointerId !== pointer) return;
      distance = Math.max(0, move.clientY - startY);
      panel.style.translate = `0 ${distance}px`;
    }, { target: panel });

    /** @param {Event} event */
    const release = (event) => {
      if (/** @type {PointerEvent} */ (event).pointerId !== pointer) return;
      pointer = -1;
      const speed = distance / Math.max(1, performance.now() - startTime);
      if (distance > panel.offsetHeight * 0.25 || (distance > 40 && speed > 0.5)) {
        panel.style.removeProperty('transition');
        // The closing animation starts from where the finger left the sheet
        closeDialog(dialog);
        return;
      }
      panel.style.transition = 'translate 0.3s cubic-bezier(0.22, 1, 0.36, 1)';
      panel.style.translate = '0 0';
      window.setTimeout(reset, 320);
    };
    this.on('pointerup', release, { target: panel });
    this.on('pointercancel', release, { target: panel });
    this.on('close', reset, { target: dialog });
  }
}

Component.define('cart-drawer', CartDrawer);
