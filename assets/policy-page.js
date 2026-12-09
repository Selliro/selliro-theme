/**
 * Whispo store policy pages (layout/theme.liquid → snippets/policy-sidebar.liquid).
 * - Builds the "On this page" list from the policy's headings (h2), giving each heading an id to link to.
 * - Marks the section being read in that list while scrolling.
 * - Keeps the list open on wide screens (sidebar) and collapsed on phones.
 * - Shows the "Last updated" line as a small note under the title.
 */
const body = document.querySelector('.shopify-policy__body');
const toc = /** @type {HTMLDetailsElement | null} */ (document.querySelector('[data-policy-toc]'));
const list = document.querySelector('[data-policy-toc-list]');

if (body) {
  const first = body.querySelector('p');
  if (first && /^\s*last updated/i.test(first.textContent || '')) first.classList.add('policy-page__updated');
}

if (body && toc && list) {
  const headings = Array.from(body.querySelectorAll('h2'));
  if (headings.length > 1) {
    /** @type {Map<Element, HTMLAnchorElement>} */
    const links = new Map();
    const used = new Set();

    headings.forEach((heading, index) => {
      let id = heading.id;
      if (!id) {
        const base = (heading.textContent || '')
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `section-${index + 1}`;
        id = base;
        for (let n = 2; used.has(id) || document.getElementById(id); n++) id = `${base}-${n}`;
        heading.id = id;
      }
      used.add(id);

      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${id}`;
      link.className = 'policy-page__toc-link';
      link.textContent = heading.textContent?.trim() || '';
      item.append(link);
      list.append(item);
      links.set(heading, link);
    });

    toc.hidden = false;
    const wide = window.matchMedia('(min-width: 990px)');
    const sync = () => {
      toc.open = wide.matches;
    };
    sync();
    wide.addEventListener('change', sync);

    // Phones: close the list after jumping to a section
    list.addEventListener('click', (event) => {
      if (!wide.matches && event.target instanceof HTMLAnchorElement) toc.open = false;
    });

    // The section being read: the last heading that has passed the top third of the screen
    /** @type {HTMLAnchorElement | undefined} */
    let current;
    const update = () => {
      const line = window.innerHeight / 3;
      let active = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) active = heading;
        else break;
      }
      const link = links.get(active);
      if (link === current) return;
      current?.removeAttribute('aria-current');
      link?.setAttribute('aria-current', 'location');
      current = link;
    };
    let frame = 0;
    window.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }
}
