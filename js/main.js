(() => {
  const products = window.DOMINION_PRODUCTS || [];
  const galleryPhotos = window.DOMINION_GALLERY || [];
  const galleryGrid = document.querySelector('#gallery-grid');
  const grid = document.querySelector('#product-grid');
  const search = document.querySelector('#menu-search');
  const filters = [...document.querySelectorAll('.filter-button')];
  const dialog = document.querySelector('#product-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  let activeFilter = 'all';
  const whatsapp = '2349037815325';
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealSelector = '.section-kicker,.section-heading,.intro-content,.services-image,.services-copy>p,.services-copy>.button,.product-card,.service-row,.flower-photo-wrap,.gallery-grid figure,.contact-left,.enquiry-form,.cta-band h2,.cta-band>p,.cta-band>.button';
  let revealObserver = null;

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -42px 0px' });
  }

  function registerRevealTargets(root = document) {
    const targets = [];
    if (root.nodeType === 1 && root.matches(revealSelector)) targets.push(root);
    if (root.querySelectorAll) targets.push(...root.querySelectorAll(revealSelector));
    targets.forEach(el => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('visible');
    });
  }

  const enquiryUrl = product => {
    const message = product
      ? 'Hello Dominion Tasty, I am interested in: ' + product.name + '. Please share more details and current availability.'
      : 'Hello Dominion Tasty, I would like to make an enquiry.';
    return 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message);
  };

  function renderProducts() {
    const query = (search?.value || '').trim().toLowerCase();
    const visible = products.filter(p =>
      (activeFilter === 'all' || p.category === activeFilter) &&
      (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(query)
    );
    if (!visible.length) {
      grid.innerHTML = '<p class="empty-state">No matching items in this collection. Try another category or contact the team.</p>';
      return;
    }
    grid.innerHTML = visible.map((p, index) =>
      '<article class="product-card" style="--card-index:' + index + ';--reveal-delay:' + (index * 45) + 'ms">' +
        '<button class="product-image" data-product="' + escapeHTML(p.id) + '" aria-label="View ' + escapeHTML(p.name) + '">' +
          '<img src="' + escapeHTML(p.image) + '" alt="' + escapeHTML(p.alt) + '" loading="lazy" decoding="async">' +
          '<span class="product-tag">' + escapeHTML(p.tag) + '</span><span class="product-image-mark" aria-hidden="true">↗</span>' +
        '</button><div class="product-info"><div class="product-category">' + escapeHTML(p.categoryLabel) + '</div>' +
          '<h3>' + escapeHTML(p.name) + '</h3><p>' + escapeHTML(p.description) + '</p>' +
          '<button class="product-open" data-product="' + escapeHTML(p.id) + '" aria-label="Discover ' + escapeHTML(p.name) + '">Discover this <span aria-hidden="true">↗</span></button>' +
        '</div></article>'
    ).join('');
    registerRevealTargets(grid);
  }

  const galleryFilters = [...document.querySelectorAll('[data-gallery-filter]')];
  const galleryMore = document.querySelector('#gallery-more');
  const galleryCount = document.querySelector('#gallery-count');
  let activeGalleryFilter = 'all';
  let galleryLimit = 12;
  const galleryPriority = [
    'IMG_0764.png', 'IMG_0707.png', 'IMG_0999.png', 'IMG_0509.png',
    'IMG_0768.png', 'IMG_0161.png', 'IMG_0981.png', 'IMG_0544.png',
    'IMG_0706.png', 'IMG_0163.png', 'IMG_1019.png', 'IMG_1038.png'
  ];
  const galleryFilename = photo => (photo.image || '').split('/').pop();
  const galleryCategory = photo => {
    const file = galleryFilename(photo);
    if (/^IMG_(016|017|018|019|020|021|0999|1005|1019|1021|1022)/.test(file)) return 'bakery';
    if (/^IMG_(0706|0707|0708|0709|0981|1038)/.test(file)) return 'catering';
    return 'meals';
  };

  function renderGallery() {
    if (!galleryGrid) return;
    const ordered = galleryPhotos.slice().sort((a, b) => {
      const aIndex = galleryPriority.indexOf(galleryFilename(a));
      const bIndex = galleryPriority.indexOf(galleryFilename(b));
      return (aIndex < 0 ? 999 : aIndex) - (bIndex < 0 ? 999 : bIndex);
    });
    const filtered = ordered.filter(photo => activeGalleryFilter === 'all' || galleryCategory(photo) === activeGalleryFilter);
    const visible = filtered.slice(0, galleryLimit);
    galleryGrid.innerHTML = visible.map((photo, index) =>
      '<figure class="gallery-card gallery-card-' + ((index % 6) + 1) + ' reveal" data-gallery-category="' + galleryCategory(photo) + '" style="--reveal-delay:' + ((index % 6) * 45) + 'ms">' +
      '<button class="gallery-open" type="button" aria-label="View photo: ' + escapeHTML(photo.title) + '" data-full="' + escapeHTML(photo.fullImage || photo.image) + '">' +
      '<img src="' + escapeHTML(photo.image) + '" alt="' + escapeHTML(photo.alt) + '" loading="lazy" decoding="async"></button>' +
      '<figcaption>' + escapeHTML(photo.title.toUpperCase()) + '</figcaption></figure>'
    ).join('');
    registerRevealTargets(galleryGrid);
    galleryGrid.querySelectorAll('figure').forEach(el => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('visible');
    });
    if (galleryCount) {
      const label = activeGalleryFilter === 'all' ? 'photographs' :
        activeGalleryFilter === 'meals' ? 'meal and pack photographs' :
        activeGalleryFilter === 'bakery' ? 'bakery and snack photographs' : 'catering photographs';
      galleryCount.textContent = 'Showing ' + visible.length + ' of ' + filtered.length + ' ' + label;
    }
    if (galleryMore) {
      galleryMore.hidden = visible.length >= filtered.length;
      const remaining = filtered.length - visible.length;
      galleryMore.innerHTML = 'Show more photos <span>↓</span><small>' + remaining + ' more</small>';
    }
  }

  galleryFilters.forEach(button => button.addEventListener('click', () => {
    activeGalleryFilter = button.dataset.galleryFilter || 'all';
    galleryLimit = 12;
    galleryFilters.forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderGallery();
  }));
  galleryMore?.addEventListener('click', () => {
    galleryLimit += 8;
    renderGallery();
  });

  function openProduct(id) {
    const p = products.find(item => item.id === id);
    if (!p) return;
    dialogContent.innerHTML =
      '<div class="dialog-layout"><img src="' + escapeHTML(p.fullImage || p.image) + '" alt="' + escapeHTML(p.alt) + '">' +
      '<div class="dialog-copy"><div class="section-kicker">' + escapeHTML(p.categoryLabel) + ' / ' + escapeHTML(p.tag) + '</div>' +
      '<h2 id="product-dialog-title">' + escapeHTML(p.name) + '</h2><p>' + escapeHTML(p.description) + '</p>' +
      '<p class="dialog-enquiry-note">Interested in this selection? Contact Dominion Tasty for details and availability.</p>' +
      '<a class="button button-dark" href="' + enquiryUrl(p) + '" target="_blank" rel="noopener">Enquire about this <span>↗</span></a></div></div>';
    dialog.showModal();
  }

  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach(b => {
      const active = b === button;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderProducts();
  }));
  search?.addEventListener('input', renderProducts);
  grid?.addEventListener('click', event => {
    const button = event.target.closest('[data-product]');
    if (button) openProduct(button.dataset.product);
  });

  const galleryDialog = document.querySelector('#gallery-dialog');
  const galleryImage = document.querySelector('#gallery-dialog-image');
  const galleryCaption = document.querySelector('#gallery-dialog-caption');
  galleryGrid?.addEventListener('click', event => {
    const button = event.target.closest('.gallery-open');
    if (!button || !galleryDialog || !galleryImage) return;
    const image = button.querySelector('img');
    if (!image) return;
    galleryImage.src = button.dataset.full || image.currentSrc || image.src;
    galleryImage.alt = image.alt;
    galleryCaption.textContent = button.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    galleryDialog.showModal();
  });
  document.querySelector('.gallery-dialog-close')?.addEventListener('click', () => galleryDialog?.close());
  galleryDialog?.addEventListener('click', event => { if (event.target === galleryDialog) galleryDialog.close(); });
  document.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
  });
  function closeMobileNavigation({ restoreFocus = false } = {}) {
    if (!menuToggle || !nav) return;
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) menuToggle.focus();
  }
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMobileNavigation()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) closeMobileNavigation({ restoreFocus: true });
  });

  document.querySelector('#enquiry-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = [
      'Hello Dominion Tasty, I would like to make an enquiry.',
      'Name: ' + data.get('name'),
      'Enquiry: ' + data.get('type'),
      data.get('date') ? 'Date: ' + data.get('date') : '',
      data.get('guests') ? 'Guest count: ' + data.get('guests') : '',
      data.get('message') ? 'Details: ' + data.get('message') : ''
    ].filter(Boolean);
    window.open('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  renderProducts();
  renderGallery();
  registerRevealTargets(document);
})();