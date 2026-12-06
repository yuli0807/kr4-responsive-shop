(() => {
  const key = 'flowershop-cart';
  const items = new Map(FlowerShopProducts.map(item => [item.id, item]));
  const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const plural = new Intl.PluralRules('ru');
  const list = document.querySelector('#cart-items');
  const badge = document.querySelector('[data-cart-count]');
  let quantities = {};

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const id of items.keys()) {
      const quantity = saved?.[id];
      if (Number.isInteger(quantity) && quantity > 0) quantities[id] = Math.min(quantity, 99);
    }
  } catch {
    // The cart can still be used while this page is open.
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    node.className = className || '';
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function countText(count) {
    const words = { one: 'букет', few: 'букета', many: 'букетов', other: 'букета' };
    return count + ' ' + words[plural.select(count)];
  }

  function lineItems() {
    return [...items.values()].filter(item => quantities[item.id]).map(item => {
      const quantity = quantities[item.id];
      const originalPrice = Number(item.price.replace(/[^\d]/g, ''));
      const price = typeof product !== 'undefined' && product.id === item.id && typeof calculateFinalPrice === 'function'
        ? Math.round(calculateFinalPrice(product.price, product.discountPercent) * 100) / 100
        : originalPrice;
      return { item, quantity, originalPrice, price };
    });
  }

  function control(label, text, action, id) {
    const button = element('button', action === 'remove' ? 'cart-remove' : '', text);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.dataset.cartAction = action;
    button.dataset.cartId = id;
    return button;
  }

  function renderItem({ item, quantity, originalPrice, price }) {
    const row = element('article', 'cart-item');
    const image = element('img');
    image.src = item.image;
    image.alt = item.alt;
    const details = element('div');
    const heading = element('h2');
    const link = element('a', '', item.title);
    link.href = item.url;
    heading.append(link);
    const prices = element('p');
    prices.append(element('strong', '', money.format(price)));
    if (price < originalPrice) prices.append(' ', element('s', '', money.format(originalPrice)));
    prices.append(' за букет');
    details.append(heading, prices);
    const controls = element('div', 'cart-item__controls');
    const quantityControls = element('div', 'cart-quantity');
    const minus = control('Уменьшить количество: ' + item.title, '−', 'minus', item.id);
    const plus = control('Увеличить количество: ' + item.title, '+', 'plus', item.id);
    minus.disabled = quantity === 1;
    plus.disabled = quantity === 99;
    quantityControls.append(minus, element('span', '', quantity), plus);
    controls.append(quantityControls, control('Удалить: ' + item.title, 'Удалить', 'remove', item.id));
    row.append(image, details, controls);
    return row;
  }

  function render() {
    const count = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
    badge.textContent = count;
    badge.hidden = count === 0;
    badge.parentElement.setAttribute('aria-label', 'Корзина, ' + countText(count));
    if (!list) return;

    const rows = lineItems();
    const original = rows.reduce((sum, row) => sum + row.originalPrice * row.quantity, 0);
    const total = rows.reduce((sum, row) => sum + row.price * row.quantity, 0);
    list.replaceChildren(...rows.map(renderItem));
    document.querySelector('#cart-count').textContent = countText(count);
    document.querySelector('#cart-empty').hidden = count > 0;
    document.querySelector('#cart-layout').hidden = count === 0;
    document.querySelector('#cart-original').textContent = money.format(original);
    document.querySelector('#cart-savings').textContent = original > total ? '−' + money.format(original - total) : money.format(0);
    document.querySelector('#cart-total').textContent = money.format(total);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-cart-action]');
    if (!button) return;
    const id = Number(button.dataset.cartId);
    const action = button.dataset.cartAction;
    if (!items.has(id)) return;
    const current = quantities[id] || 0;
    if (action === 'remove') delete quantities[id];
    if (action === 'plus' || action === 'add') quantities[id] = Math.min(99, current + 1);
    if (action === 'minus' && current > 1) quantities[id] = current - 1;

    let saved = true;
    try {
      localStorage.setItem(key, JSON.stringify(quantities));
    } catch {
      saved = false;
    }
    render();
    if (list) {
      const next = list.querySelector('[data-cart-id="' + id + '"][data-cart-action="' + action + '"]:enabled') ||
        list.querySelector('button:enabled') || document.querySelector('#cart-catalog-link');
      next.focus();
    }
    document.querySelector('#cart-status').textContent = saved
      ? 'Корзина обновлена. ' + countText(Object.values(quantities).reduce((sum, value) => sum + value, 0)) + '.'
      : 'Корзина обновлена на этой странице. Браузер заблокировал сохранение.';
  });

  const orderSummary = document.querySelector('#cart-order-summary');
  if (orderSummary && new URLSearchParams(location.search).get('cart') === '1') {
    const rows = lineItems();
    if (rows.length) {
      const select = document.querySelector('#page-bouquet');
      select.disabled = true;
      select.closest('.order-form__group').hidden = true;
      document.querySelector('.order-preview').hidden = true;
      const lines = rows.map(row => row.item.title + ' × ' + row.quantity + ' — ' + money.format(row.price * row.quantity));
      const total = rows.reduce((sum, row) => sum + row.price * row.quantity, 0);
      orderSummary.textContent = [...lines, 'Итого за букеты — ' + money.format(total)].join('\n');
      orderSummary.hidden = false;
    }
  }
  render();
})();
