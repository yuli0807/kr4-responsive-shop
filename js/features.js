(() => {
  const products = FlowerShopProducts;
  const productsById = new Map(products.map(item => [item.id, item]));
  const favoritesKey = 'flowershop-favorites';
  const profileKey = 'flowershop-profile';
  const favoriteList = document.getElementById('favorite-list');
  const profileForm = document.getElementById('shop-profile-form');
  const chat = document.getElementById('shop-chat');
  const chatLauncher = document.querySelector('.feature-chat-launcher');

  function readStorage(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  const savedIds = readStorage(favoritesKey, []);
  const favorites = new Set(
    Array.isArray(savedIds) ? savedIds.filter(id => productsById.has(id)) : [],
  );
  const bouquetWord = new Intl.PluralRules('ru');

  function favoriteCountText() {
    const forms = { one: 'букет', few: 'букета', many: 'букетов', other: 'букета' };
    return favorites.size + ' ' + forms[bouquetWord.select(favorites.size)];
  }

  function createElement(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function createFavoriteCard(item) {
    const card = createElement('article', 'feature-saved-card');
    const photo = createElement('div', 'feature-saved-card__photo');
    const image = createElement('img');
    image.src = item.image;
    image.alt = item.alt;
    image.loading = 'lazy';

    const heart = createElement('button', 'feature-favorite');
    heart.type = 'button';
    heart.dataset.favorite = String(item.id);
    const icon = createElement('span', null, '♥');
    icon.setAttribute('aria-hidden', 'true');
    heart.append(icon);
    photo.append(image, heart);

    const description = createElement('div', 'feature-saved-card__content');
    const title = createElement('h2', null, item.title);
    const details = createElement('p', 'feature-saved-card__description', item.description);
    const price = createElement('p', 'feature-saved-card__price', item.price);
    if (typeof product !== 'undefined' && product.id === item.id && typeof calculateFinalPrice === 'function') {
      const discountedPrice = calculateFinalPrice(product.price, product.discountPercent);
      price.append(createElement('small', null, 'Со скидкой ' + formatPrice(discountedPrice)));
    }
    const link = createElement('a', 'button button--secondary', 'Подробнее');
    link.href = item.url;
    link.setAttribute('aria-label', 'Подробнее о букете ' + item.title);
    description.append(title, details, price, link);
    card.append(photo, description);
    return card;
  }

  function updateFavorites() {
    if (favoriteList) {
      favoriteList.replaceChildren(...Array.from(favorites, id => createFavoriteCard(productsById.get(id))));
      document.getElementById('favorites-summary').textContent = favoriteCountText();
      document.getElementById('favorites-empty').hidden = favorites.size > 0;
    }

    for (const button of document.querySelectorAll('[data-favorite]')) {
      const id = Number(button.dataset.favorite);
      const isFavorite = favorites.has(id);
      button.setAttribute('aria-pressed', String(isFavorite));
      button.setAttribute('aria-label', productsById.get(id).title + ' — в избранном');
      button.querySelector('span').textContent = isFavorite ? '♥' : '♡';
    }

    for (const badge of document.querySelectorAll('[data-favorite-count]')) {
      badge.textContent = String(favorites.size);
      badge.hidden = favorites.size === 0;
    }
    document.querySelector('[data-favorites-link]')
      .setAttribute('aria-label', 'Избранное, ' + favoriteCountText());
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-favorite]');
    if (!button) return;

    const id = Number(button.dataset.favorite);
    if (!productsById.has(id)) return;
    const index = favoriteList
      ? [...favoriteList.querySelectorAll('[data-favorite]')].indexOf(button)
      : -1;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);

    saveStorage(favoritesKey, [...favorites]);
    updateFavorites();
    if (index >= 0) {
      const buttons = favoriteList.querySelectorAll('[data-favorite]');
      const next = buttons[Math.min(index, buttons.length - 1)];
      (next ?? document.getElementById('favorites-catalog-link')).focus();
    }
  });
  updateFavorites();

  if (profileForm) {
    const fields = ['name', 'phone', 'email', 'address'];
    const saved = readStorage(profileKey, {});
    for (const field of fields) {
      profileForm.elements.namedItem(field).value =
        typeof saved?.[field] === 'string' ? saved[field] : '';
    }
    const nameElement = document.querySelector('.feature-profile__name');
    const avatar = document.querySelector('.feature-profile__avatar');
    const status = document.getElementById('shop-profile-status');

    function showName(name) {
      nameElement.textContent = name || 'Покупатель';
      avatar.textContent = name ? Array.from(name)[0].toLocaleUpperCase('ru') : 'Ф';
    }

    showName(profileForm.elements.namedItem('name').value);
    profileForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = {};
      for (const field of fields) {
        const input = profileForm.elements.namedItem(field);
        input.value = input.value.trim();
        values[field] = input.value;
      }
      if (!profileForm.reportValidity()) return;

      const saved = saveStorage(profileKey, values);
      showName(values.name);
      status.textContent = saved ? 'Данные сохранены в этом браузере.' : 'Браузер заблокировал сохранение данных.';
    });
  }

  if (chat && chatLauncher) {
    const messages = chat.querySelector('.feature-chat__history');
    const form = chat.querySelector('.feature-chat__compose');
    const input = chat.querySelector('.feature-chat__input');
    const replies = {
      delivery: 'В пределах МКАД доставка стоит 300 руб. и бесплатна при заказе от 6000 руб. Стоимость доставки за МКАД уточним при подтверждении заказа.',
      payment: 'Уточнить способы оплаты можно по телефону +7 (906) 787-43-23. Мы принимаем звонки ежедневно с 9:00 до 21:00.',
      bouquet: 'Для нежного букета подойдут «Джульетта» или «Пудра», а для яркого — кустовые розы «Закат». Все три есть в каталоге.',
    };

    function reply(question, topic) {
      const text = question.toLocaleLowerCase('ru');
      if (topic) return replies[topic];
      if (/достав|курьер|мкад/.test(text)) return replies.delivery;
      if (/оплат|платить/.test(text)) return replies.payment;
      if (/букет|цвет|подбор/.test(text)) return replies.bouquet;
      return 'По этому вопросу можно позвонить нам по телефону +7 (906) 787-43-23 или написать на info@flowershop.ru.';
    }

    function send(question, topic) {
      const outgoing = createElement('p', 'feature-chat__message feature-chat__message--user', question);
      const incoming = createElement('p', 'feature-chat__message', reply(question, topic));
      messages.append(outgoing, incoming);
      const scrollArea = chat.querySelector('.feature-chat__messages');
      scrollArea.scrollTop = scrollArea.scrollHeight;
    }

    chatLauncher.addEventListener('click', () => {
      if (chat.open) {
        chat.close();
        return;
      }
      chat.show();
      chatLauncher.setAttribute('aria-expanded', 'true');
      input.focus();
    });
    chat.querySelector('.feature-chat__close').addEventListener('click', () => chat.close());
    chat.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        chat.close();
      }
    });
    chat.addEventListener('close', () => {
      chatLauncher.setAttribute('aria-expanded', 'false');
      chatLauncher.focus();
    });
    for (const button of chat.querySelectorAll('[data-chat-topic]')) {
      button.addEventListener('click', () => send(button.textContent.trim(), button.dataset.chatTopic));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      send(question);
      form.reset();
      input.focus();
    });
  }
})();
