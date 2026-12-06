console.table(product);

function formatPrice(price) {
  return `${price} руб.`;
}

console.log(formatPrice(product.price));

function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

const discountValue = calculateDiscount(product.price, product.discountPercent);

console.log(discountValue);

function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

const finalPrice = calculateFinalPrice(product.price, product.discountPercent);

console.log(finalPrice);

function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }

  return 'Нет в наличии';
}

console.log(getProductStatus(product));

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);

  return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${status}.`;
}

const productSummary = createProductSummary(product);

console.log(productSummary);

const price = 19990;
const isAvailable = true;

const canBuy = product.price > 0 && product.isAvailable;

console.log(canBuy);

const productOutputElement = document.querySelector('.product-output');

if (productOutputElement) {
  productOutputElement.textContent =
    `Скидка ${product.discountPercent}%. Цена со скидкой — ${formatPrice(finalPrice)}`;
  productOutputElement.hidden = false;
}

if (document.getElementById('order-dialog')) {
  // Получаем модальное окно по id.
  const orderDialog = document.getElementById('order-dialog');

  // Получаем все кнопки заказа в карточках товаров.
  const orderButtons = document.querySelectorAll('.product-card__button');

  // Получаем кнопку закрытия модального окна.
  const closeDialogButton = document.getElementById('close-order-dialog');

  // Получаем скрытое поле, в которое будет записан выбранный товар.
  const selectedProductInput = document.getElementById('selected-product');

  // Перебираем все кнопки «Заказать».
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      // Получаем название товара из data-атрибута.
      const productName = button.dataset.product;

      // Записываем название товара в скрытое поле формы.
      selectedProductInput.value = productName;

      // Открываем модальное окно.
      orderDialog.showModal();
    });
  });

  // Закрываем модальное окно по кнопке «Закрыть».
  closeDialogButton.addEventListener('click', () => {
    orderDialog.close();
  });

  // Получаем форму заявки.
  const orderForm = document.getElementById('order-form');

  // Получаем сообщение об успешной отправке.
  const successMessage = document.getElementById('success-message');

  // Обрабатываем отправку формы.
  orderForm.addEventListener('submit', (event) => {
    // Отменяем стандартную отправку формы,
    // потому что backend пока не подключён.
    event.preventDefault();

    // Сбрасываем предыдущие признаки ошибок.
    const formElements = Array.from(orderForm.elements);

    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
    });

    // Проверяем встроенные HTML-ограничения формы.
    if (!orderForm.checkValidity()) {
      formElements.forEach((element) => {
        if (element.willValidate && !element.checkValidity()) {
          element.setAttribute('aria-invalid', 'true');
        }
      });

      // Показываем стандартные сообщения браузера.
      orderForm.reportValidity();
      return;
    }

    // Показываем сообщение об успешной отправке.
    successMessage.hidden = false;

    // Очищаем форму.
    orderForm.reset();

    // Закрываем модальное окно.
    orderDialog.close();
  });
}

const orderPageForm = document.getElementById('order-form-page');

if (orderPageForm) {
  const bouquetSelect = document.getElementById('page-bouquet');
  const timeSelect = document.getElementById('page-time');
  const bouquetImage = document.getElementById('order-preview-image');
  const bouquetName = document.getElementById('order-preview-name');
  const bouquetPrice = document.getElementById('order-preview-price');
  const orderStatus = document.getElementById('order-page-status');

  const defaultPhoto = bouquetImage.getAttribute('src');
  const defaultAlt = bouquetImage.alt;
  const defaultPreviewText = bouquetName.textContent;
  const priceFormat = new Intl.NumberFormat('ru-RU');

  function updateBouquetPreview() {
    const option = bouquetSelect.selectedOptions[0];
    const hasBouquet = Boolean(option?.value);

    bouquetName.textContent = hasBouquet ? option.value : defaultPreviewText;
    bouquetImage.src = hasBouquet ? option.dataset.image : defaultPhoto;
    bouquetImage.alt = hasBouquet ? option.value : defaultAlt;
    bouquetPrice.textContent = hasBouquet
      ? `${priceFormat.format(Number(option.dataset.price))} ₽`
      : '';
    bouquetPrice.hidden = !hasBouquet;
  }

  bouquetSelect.addEventListener('change', updateBouquetPreview);
  window.addEventListener('pageshow', updateBouquetPreview);

  orderPageForm.addEventListener('input', () => {
    orderStatus.replaceChildren();
  });

  orderPageForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(orderPageForm);
    const date = data.get('date');
    const comment = data.get('comment').trim();

    const details = [
      document.querySelector('#cart-order-summary:not([hidden])')?.textContent || `Букет: ${data.get('bouquet')}`,
      `Имя: ${data.get('name').trim()}`,
      `Телефон: ${data.get('phone')}`,
      `Электронная почта: ${data.get('email')}`,
      `Адрес: ${data.get('address').trim()}`,
      `Дата доставки: ${date ? date.split('-').reverse().join('.') : 'Уточнить при подтверждении'}`,
      `Время доставки: ${timeSelect.selectedOptions[0].textContent}`,
    ];

    if (comment) {
      details.push(`Комментарий: ${comment}`);
    }

    const subject = encodeURIComponent('Заявка на букет — FlowerShop');
    const body = encodeURIComponent(details.join('\r\n'));

    const draftLink = document.createElement('a');
    draftLink.href = `${orderPageForm.action}?subject=${subject}&body=${body}`;
    draftLink.textContent = 'Открыть письмо ещё раз';

    orderStatus.replaceChildren(draftLink);
    draftLink.click();
  });
}
