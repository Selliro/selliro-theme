/**
 * Slide product → New Arrivals scroll flight (sections/slideshow.liquid, slide setting "Fly into New Arrivals
 * while scrolling").
 *
 * The product image on a slide follows the scroll: scrolling down lifts it off the slide, carries it down the
 * page (tilting a little on the way) and lands it on the image of the first product card in New Arrivals, where
 * it fades into that card. Scrolling up reverses the flight.
 *
 * - The flight trails the scroll by a short inertia (about 160 ms), so mouse-wheel steps glide instead of jump.
 * - The travelling copy sits in page space (position: absolute), so the browser scrolls it with the page; each
 *   frame only changes its transform, opacity and corner radius.
 * - Only the active slide's image flies. While a slide fades out, its image fades with it; another slide never
 *   shows a product that isn't its own.
 * - While the product is in the air the slideshow keeps its slide (autoplay continues once it is back or landed).
 * - The landing card shows its own image whenever nothing is on its way to it.
 *
 * Off with reduced motion, when the slide image is hidden (e.g. "Show on mobile" off) or with no New Arrivals
 * section below the slideshow.
 */
(() => {
  if (window.__slideProductFly) return;
  window.__slideProductFly = true;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (/** @type {number} */ v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => a + (b - a) * t;
  const easeInOut = (/** @type {number} */ t) => 0.5 - Math.cos(Math.PI * t) / 2;
  const LAND = 0.86; // the last part of the flight fades into the card
  const INERTIA = 0.16; // seconds

  /** @type {HTMLDivElement | null} */
  let flyer = null;
  /** @type {HTMLImageElement | null} */
  let flyerImg = null;
  /** @type {HTMLImageElement | null} */
  let source = null; // the slide image that flies
  /** @type {HTMLElement | null} */
  let target = null; // the card image it lands on
  /** @type {number | null} */
  let progress = null;
  let lastTime = 0;
  let frame = 0;
  /** @type {any} */
  let held = null; // slideshow kept on its slide
  let base = { w: 0, h: 0 };

  const queue = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const makeFlyer = () => {
    flyer = document.createElement('div');
    flyer.className = 'slide-product-flyer';
    flyer.setAttribute('aria-hidden', 'true');
    flyer.style.cssText =
      'position:absolute;left:0;top:0;z-index:7;pointer-events:none;visibility:hidden;opacity:0;will-change:transform,opacity;transform-origin:50% 50%;';
    flyerImg = document.createElement('img');
    flyerImg.alt = '';
    flyerImg.decoding = 'async';
    flyerImg.style.cssText =
      'display:block;width:100%;height:100%;object-fit:cover;filter:drop-shadow(0 26px 30px rgb(0 0 0 / 0.26));';
    flyer.append(flyerImg);
    document.body.append(flyer);
  };

  const setStyle = (/** @type {HTMLElement | null | undefined} */ el, /** @type {string} */ prop, /** @type {string} */ value) => {
    if (el && el.style.getPropertyValue(prop) !== value) el.style.setProperty(prop, value);
  };
  const setFlying = (/** @type {HTMLImageElement | null} */ img, /** @type {boolean} */ on) => {
    const wrap = img?.closest('[data-fly-product]');
    if (wrap) wrap.toggleAttribute('data-flying', on);
  };
  const stackOf = (/** @type {HTMLElement | null} */ media) => media?.querySelector('.new-arrivals-card__media-stack');
  const radiusOf = (/** @type {Element | null | undefined} */ el) => (el ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0);

  /** How visible a slide is right now (0–1): slides cross-fade, so this follows the fade as it happens */
  const slideVisibility = (/** @type {HTMLElement} */ img) => {
    const slide = img.closest('.slideshow__slide');
    if (!slide) return 1;
    return clamp(parseFloat(getComputedStyle(slide).opacity) || 0);
  };

  /** The image of the most visible slide set to fly, and how visible that slide is */
  const pickSource = () => {
    /** @type {HTMLImageElement | null} */
    let best = null;
    let bestVis = 0;
    for (const img of document.querySelectorAll('[data-fly-product] img')) {
      if (!(img instanceof HTMLImageElement) || !img.offsetWidth) continue;
      const vis = slideVisibility(img);
      if (vis > bestVis + 0.001) {
        best = img;
        bestVis = vis;
      }
    }
    return { img: best, vis: bestVis };
  };

  /** First product card of the open New Arrivals tab below the slideshow */
  const findTarget = (/** @type {Element} */ from) => {
    for (const panel of document.querySelectorAll('.new-arrivals-showcase__panel.is-active, .new-arrivals-showcase__panel:not([hidden])')) {
      if (!(from.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      const media = panel.querySelector('.new-arrivals-card__media');
      if (media instanceof HTMLElement && media.offsetWidth) return media;
    }
    return null;
  };

  /** The slide image's smallest srcset file that is still sharp at the flyer's largest size */
  const sharpSource = (/** @type {HTMLImageElement} */ img, /** @type {number} */ needed) => {
    const candidates = (img.getAttribute('srcset') || '')
      .split(',')
      .map((entry) => entry.trim().split(/\s+/))
      .map(([url, width]) => ({ url, width: parseInt(width, 10) || 0 }))
      .filter((c) => c.url && c.width)
      .sort((a, b) => a.width - b.width);
    const fit = candidates.find((c) => c.width >= needed) || candidates[candidates.length - 1];
    return fit?.url || img.currentSrc || img.src;
  };

  const hold = (/** @type {any} */ show) => {
    if (show === held) return;
    held?.resume?.();
    held = show;
    held?.suspend?.();
  };

  const hideFlyer = () => {
    setStyle(flyer, 'visibility', 'hidden');
    setStyle(flyer, 'opacity', '0');
  };

  const release = () => {
    hideFlyer();
    setFlying(source, false);
    setStyle(stackOf(target), 'opacity', '');
  };

  function tick(/** @type {number} */ now) {
    frame = 0;
    const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;

    const { img, vis } = reducedMotion.matches ? { img: null, vis: 0 } : pickSource();
    const nextTarget = img ? findTarget(img) : null;
    if (img !== source || nextTarget !== target) {
      release();
      source = img;
      target = nextTarget;
      progress = null;
    }
    if (!source || !target) {
      hold(null);
      lastTime = 0;
      return;
    }

    const vh = window.innerHeight;
    const y = window.scrollY;
    const s = source.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    if (!s.width || !t.width) return release();
    const sTop = s.top + y;
    const tTop = t.top + y;
    if (tTop <= sTop) return release();

    // Take off once the product passes the middle of the screen; land with the card a little above the middle
    const start = Math.max(0, sTop + s.height / 2 - vh / 2);
    const end = Math.max(tTop + t.height / 2 - vh * 0.55, start + 240);
    const goal = clamp((y - start) / (end - start));

    // Inertia: glide toward the scroll position (straight there on the first frame, e.g. after a reload)
    if (progress === null) progress = goal;
    progress += (goal - progress) * (1 - Math.exp(-dt / INERTIA));
    if (Math.abs(goal - progress) < 0.0008) progress = goal;
    const p = progress;
    // Keep going while the glide catches up or the product's slide is mid-fade
    const moving = p !== goal || (vis > 0 && vis < 1);

    const stack = stackOf(target);
    const inAir = p > 0 && p < 1;
    hold(inAir && vis > 0 ? source.closest('slideshow-component') : null);

    if (!inAir || vis <= 0) {
      hideFlyer();
      setFlying(source, p > 0);
      // Before take-off the card waits for the product only while the product's slide shows
      setStyle(stack, 'opacity', p >= 1 || vis <= 0 ? '' : (1 - vis).toFixed(3));
      if (moving) queue();
      else lastTime = 0;
      return;
    }

    if (!flyer) makeFlyer();
    // One fixed box (the larger of the two sizes), so the image only ever scales down and stays sharp
    const w = Math.max(s.width, t.width);
    const h = w * (s.height / s.width);
    const src = sharpSource(source, w * (window.devicePixelRatio || 1));
    if (flyerImg && src && flyerImg.getAttribute('src') !== src) flyerImg.src = src;
    if (flyer && (Math.abs(base.w - w) > 0.5 || Math.abs(base.h - h) > 0.5)) {
      base = { w, h };
      flyer.style.width = `${w}px`;
      flyer.style.height = `${h}px`;
    }

    // Sideways movement eases in and out while the downward movement follows the scroll: a gentle curve
    const e = easeInOut(p);
    const width = lerp(s.width, t.width, e);
    const cx = lerp(s.left + s.width / 2, t.left + t.width / 2, e);
    // Page coordinates, relative to the flyer's containing block (the body if it is positioned)
    const origin = document.body.getBoundingClientRect();
    const bodyPositioned = getComputedStyle(document.body).position !== 'static';
    const ox = bodyPositioned ? origin.left : -window.scrollX;
    const oy = bodyPositioned ? origin.top + y : 0;
    const cy = lerp(sTop + s.height / 2, tTop + t.height / 2, p) - oy;
    const arc = Math.sin(p * Math.PI);
    const scale = (width / w) * (1 + 0.05 * arc);
    const landing = clamp((p - LAND) / (1 - LAND));
    // Corners go from the slide image's rounding to the card's (set before scaling, so divide by the scale)
    const radius = lerp(radiusOf(source), radiusOf(stack || target), e) / scale;

    if (flyer && flyerImg) {
      flyer.style.transform = `translate3d(${(cx - ox - w / 2).toFixed(2)}px, ${(cy - h / 2).toFixed(2)}px, 0) rotate(${(-9 * arc).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      flyerImg.style.borderRadius = `${radius.toFixed(1)}px`;
    }
    setStyle(flyer, 'visibility', 'visible');
    setStyle(flyer, 'opacity', ((1 - landing) * vis).toFixed(3));
    setFlying(source, true);
    // Card image: hidden while the product is on its way; it fades in as the product lands
    setStyle(stack, 'opacity', clamp(1 - vis * (1 - landing)).toFixed(3));

    if (moving) queue();
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  window.addEventListener('load', queue);
  reducedMotion.addEventListener?.('change', queue);

  // Slide changes (and their cross-fade), New Arrivals tab changes and theme editor reloads change what flies and
  // where it lands
  new MutationObserver(queue).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-active', 'hidden', 'class'],
  });
  document.addEventListener('transitionrun', queue, { passive: true });
  document.addEventListener('transitionend', queue, { passive: true });
  document.addEventListener('shopify:section:load', queue);
  document.addEventListener('shopify:section:unload', () => {
    release();
    hold(null);
    source = null;
    target = null;
    queue();
  });
  queue();
})();
