(() => {
  const form = document.querySelector('.filters-form');
  const results = document.getElementById('catalog-filter-status');
  const cards = [...document.querySelectorAll('.catalog-products .product-card[data-price]')];
  if (!form || !results) return;

  const allCategories = form.querySelector('input[value="all"]');
  const categories = [...form.querySelectorAll('input[name="category"]:not([value="all"])')];
  const priceFrom = form.elements.namedItem('price-from');
  const priceTo = form.elements.namedItem('price-to');

  function getPrice(card) {
    if (
      typeof product !== 'undefined' &&
      typeof calculateFinalPrice === 'function' &&
      card.dataset.productId === String(product.id)
    ) {
      return calculateFinalPrice(product.price, product.discountPercent);
    }

    return Number(card.dataset.price);
  }

  function updateAllCategories() {
    allCategories.checked = !categories.some(checkbox => checkbox.checked);
  }

  function filterCards() {
    const min = priceFrom.value === '' ? 0 : priceFrom.valueAsNumber;
    const max = priceTo.value === '' ? Infinity : priceTo.valueAsNumber;
    priceTo.setCustomValidity(min > max ? 'Цена «До» должна быть не меньше цены «От».' : '');
    if (!form.checkValidity()) return false;

    const selected = categories.filter(checkbox => checkbox.checked).map(checkbox => checkbox.value);
    let hasMatches = false;
    for (const card of cards) {
      const price = getPrice(card);
      const matchesCategory = selected.length === 0 || selected.includes(card.dataset.category);
      const matches = matchesCategory && price >= min && price <= max;
      card.hidden = !matches;
      hasMatches ||= matches;
    }
    results.textContent = hasMatches ? '' : 'Букеты не найдены.';
    return true;
  }

  function restoreFilters() {
    const params = new URLSearchParams(location.search);
    const selected = params.getAll('category');
    for (const checkbox of categories) {
      checkbox.checked = selected.includes(checkbox.value);
    }
    updateAllCategories();
    priceFrom.value = params.get('price-from') ?? '';
    priceTo.value = params.get('price-to') ?? '';
    filterCards();
  }

  function saveFilters() {
    const url = new URL(location.href);
    for (const key of ['category', 'price-from', 'price-to']) {
      url.searchParams.delete(key);
    }
    for (const checkbox of categories) {
      if (checkbox.checked) url.searchParams.append('category', checkbox.value);
    }
    for (const input of [priceFrom, priceTo]) {
      if (input.value !== '') url.searchParams.set(input.name, input.value);
    }
    history.replaceState(history.state, '', url);
  }

  form.addEventListener('change', event => {
    if (event.target.name !== 'category') return;
    if (event.target === allCategories && allCategories.checked) {
      for (const checkbox of categories) checkbox.checked = false;
    }
    updateAllCategories();
  });

  form.addEventListener('input', event => {
    if (event.target === priceFrom || event.target === priceTo) {
      priceTo.setCustomValidity('');
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (filterCards()) {
      saveFilters();
    } else {
      form.reportValidity();
    }
  });

  restoreFilters();
})();
