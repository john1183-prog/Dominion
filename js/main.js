(() => {
  const products = window.DOMINION_PRODUCTS || [];
  const grid = document.querySelector('#product-grid');
  const search = document.querySelector('#menu-search');
  const filters = [...document.querySelectorAll('.filter-button')];
  const dialog = document.querySelector('#product-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  let activeFilter = 'all';
  const whatsapp = '2349037815325';
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function renderProducts() {
    const query = (search?.value || '').trim().toLowerCase();
    const visible = products.filter(p => (activeFilter === 'all' || p.category === activeFilter) && `${p.name} ${p.description}`.toLowerCase().includes(query));
    if (!visible.length) { grid.innerHTML = '<p class="empty-state">Nothing on this part of the menu yet. Try another search or ask us what is available.</p>'; return; }
    grid.innerHTML = visible.map(p => `<article class="product-card"><button class="product-image" data-product="${escapeHTML(p.id)}" aria-label="View ${escapeHTML(p.name)}"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.alt)}" loading="lazy"><span class="product-tag">${escapeHTML(p.tag)}</span></button><div class="product-info"><div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p><button class="product-open" data-product="${escapeHTML(p.id)}">Discover this <span aria-hidden="true">↗</span></button></div><span class="product-price">${escapeHTML(p.price)}</span></div></article>`).join('');
  }
  function openProduct(id) {
    const p = products.find(item => item.id === id); if (!p) return;
    const message = `Hello Dominion Tasty, I'd like to enquire about ${p.name}. Please share current options, portions and pricing.`;
    dialogContent.innerHTML = `<div class="dialog-layout"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.alt)}"><div class="dialog-copy"><div class="section-kicker">${escapeHTML(p.tag)}</div><h2>${escapeHTML(p.name)}</h2><p>${escapeHTML(p.description)}</p><p><strong>${escapeHTML(p.price)}</strong></p><a class="button button-dark" href="https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">Enquire on WhatsApp <span>↗</span></a></div></div>`;
    dialog.showModal();
  }
  filters.forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; filters.forEach(b => { const selected = b === button; b.classList.toggle('active', selected); b.setAttribute('aria-pressed', String(selected)); }); renderProducts(); }));
  search?.addEventListener('input', renderProducts);
  grid?.addEventListener('click', event => { const button = event.target.closest('[data-product]'); if (button) openProduct(button.dataset.product); });
  document.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  menuToggle?.addEventListener('click', () => { const open = menuToggle.getAttribute('aria-expanded') !== 'true'; menuToggle.setAttribute('aria-expanded', String(open)); menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); nav.classList.toggle('open', open); });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuToggle?.setAttribute('aria-expanded', 'false'); menuToggle?.setAttribute('aria-label', 'Open navigation'); }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav?.classList.contains('open')) { nav.classList.remove('open'); menuToggle?.setAttribute('aria-expanded', 'false'); menuToggle?.setAttribute('aria-label', 'Open navigation'); menuToggle?.focus(); } });
  document.querySelector('#enquiry-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = ['Hello Dominion Tasty, I would like to make an enquiry.', `Name: ${data.get('name')}`, `Enquiry: ${data.get('type')}`, data.get('date') ? `Date: ${data.get('date')}` : '', data.get('guests') ? `Guest count: ${data.get('guests')}` : '', data.get('message') ? `Details: ${data.get('message')}` : ''].filter(Boolean);
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  // Native dialog gallery viewer, keyboard accessible and dismissible with Escape.
  const galleryDialog = document.querySelector('#gallery-dialog');
  const galleryImage = document.querySelector('#gallery-dialog-image');
  const galleryCaption = document.querySelector('#gallery-dialog-caption');
  document.querySelectorAll('.gallery-grid figure').forEach(figure => {
    const image = figure.querySelector('img');
    const caption = figure.querySelector('figcaption');
    if (!image) return;
    figure.tabIndex = 0;
    figure.setAttribute('role', 'button');
    figure.setAttribute('aria-label', 'View image: ' + (caption?.textContent?.trim() || image.alt));
    const show = () => {
      if (!galleryDialog || !galleryImage) return;
      galleryImage.src = image.currentSrc || image.src;
      galleryImage.alt = image.alt;
      if (galleryCaption) galleryCaption.textContent = caption?.textContent?.trim() || image.alt;
      galleryDialog.showModal();
    };
    figure.addEventListener('click', show);
    figure.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(); }
    });
  });
  document.querySelector('.gallery-dialog-close')?.addEventListener('click', () => galleryDialog?.close());
  galleryDialog?.addEventListener('click', event => { if (event.target === galleryDialog) galleryDialog.close(); });

  const year = document.querySelector('#year'); if (year) year.textContent = new Date().getFullYear();
  const revealTargets = document.querySelectorAll('.section-kicker, .section-heading, .product-card, .service-row, .gallery-grid figure, .contact-left, .enquiry-form');
  revealTargets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), {threshold:.12});
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add('visible'));
  renderProducts();
})();