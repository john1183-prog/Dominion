(() => {
  const products = window.DOMINION_PRODUCTS || [];
  const galleryPhotos = window.DOMINION_GALLERY || [];
  const galleryGrid = document.querySelector('#gallery-grid');
  const grid = document.querySelector('#product-grid');
  const search = document.querySelector('#menu-search');
  const filters = [...document.querySelectorAll('.filter-button')];
  const dialog = document.querySelector('#product-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  const basketItems = document.querySelector('#basket-items');
  const basketCount = document.querySelector('#basket-count');
  const basketCountLabel = document.querySelector('#basket-count-label');
  const basketStatus = document.querySelector('#basket-status');
  const sendOrder = document.querySelector('#send-order');
  let activeFilter = 'all';
  const basket = new Map();
  // Existing WhatsApp destination is unverified and must be confirmed before launch.
  const whatsapp = '2349037815325';
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function renderProducts() {
    const query = (search?.value || '').trim().toLowerCase();
    const visible = products.filter(p => (activeFilter === 'all' || p.category === activeFilter) && `${p.name} ${p.description}`.toLowerCase().includes(query));
    if (!visible.length) { grid.innerHTML = '<p class="empty-state">Nothing on this part of the menu yet. Try another search or ask us what is available.</p>'; return; }
    grid.innerHTML = visible.map(p => `<article class="product-card"><button class="product-image" data-product="${escapeHTML(p.id)}" aria-label="View ${escapeHTML(p.name)}"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.alt)}" loading="lazy"><span class="product-tag">${escapeHTML(p.tag)}</span></button><div class="product-info"><div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p><button class="product-open" data-product="${escapeHTML(p.id)}" aria-label="Discover ${escapeHTML(p.name)}">Discover this <span aria-hidden="true">↗</span></button></div><span class="product-price">${escapeHTML(p.price)}</span></div></article>`).join('');
  }

  function renderGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = galleryPhotos.map(photo => `<figure><button class="gallery-open" type="button" aria-label="View photo: ${escapeHTML(photo.title)}" data-full="${escapeHTML(photo.fullImage || photo.image)}"><img src="${escapeHTML(photo.image)}" alt="${escapeHTML(photo.alt)}" loading="lazy" decoding="async"></button><figcaption>${escapeHTML(photo.title.toUpperCase())}</figcaption></figure>`).join('');
  }

  function renderBasket() {
    const count = [...basket.values()].reduce((sum, item) => sum + item.quantity, 0);
    if (basketCount) basketCount.textContent = count;
    if (basketCountLabel) basketCountLabel.textContent = `(${count})`;
    const navBasket = document.querySelector('.basket-nav');
    if (navBasket) navBasket.setAttribute('aria-label', `Your basket, ${count} ${count === 1 ? 'item' : 'items'}`);
    if (sendOrder) sendOrder.disabled = count === 0;
    if (!basketItems) return;
    if (!basket.size) {
      basketItems.innerHTML = '<p class="basket-empty">Your basket is waiting for its first good idea.</p>';
      if (basketStatus) basketStatus.textContent = 'No items added yet.';
      return;
    }
    basketItems.innerHTML = [...basket.values()].map(item => `<article class="basket-item" data-basket-id="${escapeHTML(item.id)}"><div class="basket-item-copy"><h4>${escapeHTML(item.name)}</h4><p>Price and portion confirmed on enquiry</p>${item.notes ? `<p class="basket-item-notes">Notes: ${escapeHTML(item.notes)}</p>` : ''}</div><div class="basket-quantity" aria-label="Quantity controls for ${escapeHTML(item.name)}"><button type="button" data-quantity="-1" aria-label="Remove one ${escapeHTML(item.name)}">−</button><span>${item.quantity}</span><button type="button" data-quantity="1" aria-label="Add one ${escapeHTML(item.name)}">+</button></div><button class="basket-remove" type="button" data-remove aria-label="Remove ${escapeHTML(item.name)} from basket">Remove</button></article>`).join('');
    if (basketStatus) basketStatus.textContent = `${count} ${count === 1 ? 'item' : 'items'} ready for an enquiry. No payment is taken.`;
  }

  function addToBasket(product, quantity, notes) {
    const existing = basket.get(product.id);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + quantity);
      if (notes) existing.notes = [existing.notes, notes].filter(Boolean).join('; ');
    } else basket.set(product.id, { id: product.id, name: product.name, quantity, notes });
    renderBasket();
    dialog.close();
    document.querySelector('#basket')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  function openProduct(id) {
    const p = products.find(item => item.id === id); if (!p) return;
    dialogContent.innerHTML = `<div class="dialog-layout"><img src="${escapeHTML(p.fullImage || p.image)}" alt="${escapeHTML(p.alt)}"><div class="dialog-copy"><div class="section-kicker">${escapeHTML(p.tag)}</div><h2 id="product-dialog-title">${escapeHTML(p.name)}</h2><p>${escapeHTML(p.description)}</p><p><strong>${escapeHTML(p.price)}</strong></p><form class="add-to-basket-form" id="add-to-basket-form" data-product-id="${escapeHTML(p.id)}"><label for="product-quantity">Quantity</label><div class="quantity-input-wrap"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><input id="product-quantity" name="quantity" type="number" min="1" max="99" value="1" required><button type="button" data-step="1" aria-label="Increase quantity">+</button></div><label for="product-notes">Portion or preparation notes <span>(optional)</span></label><textarea id="product-notes" name="notes" rows="2" maxlength="240" placeholder="e.g. preferred portion, spice level, dietary request"></textarea><p class="price-disclaimer">We'll confirm available portions and pricing before you commit.</p><button class="button button-dark" type="submit">Add to basket <span>＋</span></button></form></div></div>`;
    dialog.showModal();
  }

  filters.forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; filters.forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); }); renderProducts(); }));
  search?.addEventListener('input', renderProducts);
  grid?.addEventListener('click', event => { const button = event.target.closest('[data-product]'); if (button) openProduct(button.dataset.product); });
  dialogContent?.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (!step) return;
    const input = dialogContent.querySelector('#product-quantity');
    input.value = Math.max(1, Math.min(99, Number(input.value || 1) + Number(step.dataset.step)));
  });
  dialogContent?.addEventListener('submit', event => {
    if (event.target.id !== 'add-to-basket-form') return;
    event.preventDefault();
    const data = new FormData(event.target);
    const quantity = Math.max(1, Math.min(99, Number(data.get('quantity')) || 1));
    const product = products.find(p => p.id === event.target.dataset.productId);
    if (product) addToBasket(product, quantity, String(data.get('notes') || '').trim());
  });
  const galleryDialog = document.querySelector('#gallery-dialog');
  const galleryImage = document.querySelector('#gallery-dialog-image');
  const galleryCaption = document.querySelector('#gallery-dialog-caption');
  document.querySelector('.gallery-grid')?.addEventListener('click', event => {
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
  basketItems?.addEventListener('click', event => {
    const row = event.target.closest('[data-basket-id]');
    if (!row) return;
    const item = basket.get(row.dataset.basketId);
    if (!item) return;
    if (event.target.closest('[data-remove]')) basket.delete(item.id);
    else {
      const delta = Number(event.target.closest('[data-quantity]')?.dataset.quantity || 0);
      item.quantity = Math.max(0, Math.min(99, item.quantity + delta));
      if (!item.quantity) basket.delete(item.id);
    }
    renderBasket();
  });
  sendOrder?.addEventListener('click', () => {
    if (!basket.size) return;
    const lines = ['Hello Dominion Tasty, I would like to enquire about the following order:', ...[...basket.values()].map(item => `• ${item.name} — quantity: ${item.quantity}${item.notes ? ` — notes: ${item.notes}` : ''}`), '', 'Please confirm available portions, pricing, lead time and delivery or collection options.', 'Name:', 'Preferred date:', 'Delivery/collection location:'];
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  menuToggle?.addEventListener('click', () => { const open = menuToggle.getAttribute('aria-expanded') !== 'true'; menuToggle.setAttribute('aria-expanded', String(open)); menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); nav.classList.toggle('open', open); });
  function closeMobileNavigation({ restoreFocus = false } = {}) {
    if (!menuToggle || !nav) return;
    nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) menuToggle.focus();
  }
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMobileNavigation()));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav?.classList.contains('open')) closeMobileNavigation({ restoreFocus: true }); });
  document.querySelector('#enquiry-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = ['Hello Dominion Tasty, I would like to make an enquiry.', `Name: ${data.get('name')}`, `Enquiry: ${data.get('type')}`, data.get('date') ? `Date: ${data.get('date')}` : '', data.get('guests') ? `Guest count: ${data.get('guests')}` : '', data.get('message') ? `Details: ${data.get('message')}` : ''].filter(Boolean);
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
  const year = document.querySelector('#year'); if (year) year.textContent = new Date().getFullYear();
  const revealTargets = document.querySelectorAll('.section-kicker, .section-heading, .product-card, .service-row, .gallery-grid figure, .contact-left, .enquiry-form');
  revealTargets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), {threshold:.12});
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add('visible'));
  renderProducts();
  renderGallery();
  renderBasket();
})();
