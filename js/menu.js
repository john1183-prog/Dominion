(() => {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const filterButtons = [...document.querySelectorAll('.menu-filter')];
  const search = document.querySelector('#menu-search');
  const menuItems = [...document.querySelectorAll('[data-menu-item]')];
  const sections = [...document.querySelectorAll('[data-menu-section]')];
  const resultCount = document.querySelector('#menu-result-count');
  const emptyState = document.querySelector('#menu-empty');
  const resetButton = document.querySelector('#menu-reset');
  let activeFilter = 'all';
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function applyFilters() {
    const query = normalize(search?.value.trim());
    let visibleCount = 0;

    menuItems.forEach(item => {
      const categoryMatches = activeFilter === 'all' || item.dataset.category === activeFilter;
      const searchable = normalize((item.dataset.search || '') + ' ' + item.textContent);
      const queryMatches = !query || searchable.includes(query);
      const visible = categoryMatches && queryMatches;
      item.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    sections.forEach(section => {
      const visibleItems = [...section.querySelectorAll('[data-menu-item]')].filter(item => !item.hidden);
      section.hidden = visibleItems.length === 0;
      section.querySelectorAll('.menu-panel,.menu-package-grid,.platter-group').forEach(group => {
        const groupItems = [...group.querySelectorAll('[data-menu-item]')];
        if (groupItems.length) group.hidden = groupItems.every(item => item.hidden);
      });
    });

    if (resultCount) resultCount.textContent = query || activeFilter !== 'all'
      ? 'Showing ' + visibleCount + ' matching menu ' + (visibleCount === 1 ? 'item' : 'items')
      : 'Showing the full menu · ' + visibleCount + ' selections';
    if (emptyState) emptyState.hidden = visibleCount !== 0;
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
    });
  });

  search?.addEventListener('input', applyFilters);

  resetButton?.addEventListener('click', () => {
    activeFilter = 'all';
    if (search) search.value = '';
    filterButtons.forEach(button => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-order]');
    if (!button) return;
    const item = button.dataset.order || 'a menu enquiry';
    const message = 'Hello Dominion Tasty, I would like to enquire about: ' + item + '. Please confirm availability and the final order total.';
    const url = 'https://wa.me/2349037815325?text=' + encodeURIComponent(message);
    window.open(url, '_blank', 'noopener');
  });

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('open', open);
  });

  function closeMobileNavigation() {
    if (!menuToggle || !nav) return;
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileNavigation));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) closeMobileNavigation();
  });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
  applyFilters();
})();