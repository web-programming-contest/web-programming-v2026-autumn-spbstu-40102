import {
  Product,
  groupProductsByCategory,
  getUniqueCategories,
  groupProductsByPriceRange,
  findProductsByCategory,
  findProductsAbovePrice,
} from './model.js';

const STORAGE_KEY = 'lab4-products';

const initialProducts = [
  new Product(1, 'Беспроводные наушники', ['Электроника', 'Аксессуары'], 3490),
  new Product(2, 'Настольная лампа', ['Дом', 'Освещение'], 1890),
  new Product(3, 'Городской рюкзак', ['Аксессуары', 'Одежда'], 4290),
  new Product(4, 'Керамическая кружка', ['Дом', 'Посуда'], 650),
  new Product(
    5,
    'Механическая клавиатура',
    ['Электроника', 'Аксессуары'],
    7590,
  ),
];

function loadProducts() {
  try {
    const savedProducts = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (Array.isArray(savedProducts)) {
      return savedProducts.map(
        (item) => new Product(item.id, item.name, item.categories, item.price),
      );
    }
  } catch (error) {
    console.warn('Не удалось загрузить сохранённые товары:', error);
  }

  return initialProducts.map(
    (product) =>
      new Product(product.id, product.name, product.categories, product.price),
  );
}

let products = loadProducts();

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

if (localStorage.getItem(STORAGE_KEY) === null) {
  saveProducts();
}

function performAsync(operation) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        resolve(operation());
      } catch (error) {
        reject(error);
      }
    }, 200);
  });
}

const productForm = document.querySelector('#product-form');
const categoryForm = document.querySelector('#category-form');
const productsList = document.querySelector('#products-list');
const categoryProductSelect = document.querySelector('#category-product');
const categoryFilter = document.querySelector('#category-filter');
const priceFilter = document.querySelector('#price-filter');
const productFormMessage = document.querySelector('#product-form-message');
const categoryFormMessage = document.querySelector('#category-form-message');

function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
  }).format(price);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error', isError);
}

function renderSelects() {
  const selectedCategory = categoryFilter.value;
  const selectedProduct = categoryProductSelect.value;

  categoryFilter.replaceChildren(new Option('Все категории', ''));
  getUniqueCategories(products).forEach((category) => {
    categoryFilter.add(new Option(category, category));
  });

  if (getUniqueCategories(products).includes(selectedCategory)) {
    categoryFilter.value = selectedCategory;
  }

  categoryProductSelect.replaceChildren(new Option('Выберите товар', ''));
  products.forEach((product) => {
    categoryProductSelect.add(
      new Option(`${product.name} (ID: ${product.id})`, String(product.id)),
    );
  });

  if (products.some((product) => String(product.id) === selectedProduct)) {
    categoryProductSelect.value = selectedProduct;
  }
}

function renderStatistics() {
  document.querySelector('#header-product-count').textContent = products.length;
  document.querySelector('#header-category-count').textContent =
    getUniqueCategories(products).length;
}

function renderGroups() {
  const categoryGroups = document.querySelector('#category-groups');
  const priceGroups = document.querySelector('#price-groups');

  categoryGroups.replaceChildren();
  const groupedCategories = groupProductsByCategory(products);

  if (groupedCategories.size === 0) {
    categoryGroups.append(
      createElement('p', 'no-categories', 'Категорий пока нет.'),
    );
  }

  groupedCategories.forEach((items, category) => {
    const row = createElement('div', 'group-row');
    row.append(
      createElement('span', '', category),
      createElement('strong', '', String(items.length)),
    );
    categoryGroups.append(row);
  });

  priceGroups.replaceChildren();
  groupProductsByPriceRange(products).forEach((group) => {
    const row = createElement('div', 'group-row');
    row.append(
      createElement('span', '', group.label),
      createElement('strong', '', String(group.products.length)),
    );
    priceGroups.append(row);
  });
}

function createCategoryForm(product, action) {
  const isAdding = action === 'add';
  const form = createElement(
    'form',
    isAdding ? 'card-category-form' : 'card-delete-category',
  );
  const input = document.createElement('input');
  input.type = 'text';
  input.required = true;
  input.maxLength = 40;
  input.placeholder = isAdding ? 'Новая категория' : 'Категория для удаления';
  input.setAttribute('aria-label', input.placeholder);

  const button = createElement(
    'button',
    `button ${isAdding ? 'button-primary' : 'button-secondary'}`,
    isAdding ? 'Добавить категорию' : 'Удалить категорию',
  );
  button.type = 'submit';
  form.append(input, button);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;

    try {
      await performAsync(() => {
        if (isAdding) {
          product.addCategory(input.value);
        } else {
          product.removeCategory(input.value);
        }
      });
      saveProducts();
      render();
    } catch (error) {
      window.alert(error.message);
    } finally {
      button.disabled = false;
    }
  });

  return form;
}

function createProductCard(product) {
  const card = createElement('article', 'product-card');
  card.dataset.testid = 'entity-card';

  const top = createElement('div', 'product-top');
  top.append(
    createElement('span', 'product-id', `ID: ${product.id}`),
    createElement('span', 'product-id', `Категорий: ${product.categoryCount}`),
  );

  card.append(
    top,
    createElement('h3', '', product.name),
    createElement('p', 'product-price', formatPrice(product.price)),
    createElement('p', 'category-label', 'Категории'),
  );

  const tags = createElement('div', 'category-tags');
  if (product.categories.length === 0) {
    tags.append(createElement('span', 'no-categories', 'Категорий нет'));
  } else {
    product.categories.forEach((category) => {
      tags.append(createElement('span', 'category-tag', category));
    });
  }

  card.append(
    tags,
    createCategoryForm(product, 'add'),
    createCategoryForm(product, 'remove'),
  );

  const deleteButton = createElement(
    'button',
    'button button-danger delete-product',
    'Удалить товар',
  );
  deleteButton.type = 'button';
  deleteButton.dataset.testid = 'delete-entity';
  deleteButton.addEventListener('click', async () => {
    deleteButton.disabled = true;

    try {
      await performAsync(() => {
        products = products.filter((item) => item.id !== product.id);
      });
      saveProducts();
      render();
    } finally {
      deleteButton.disabled = false;
    }
  });

  card.append(deleteButton);
  return card;
}

function renderProducts() {
  const selectedCategory = categoryFilter.value;
  const minPrice = priceFilter.value.trim();
  let visibleProducts = products;

  if (selectedCategory) {
    visibleProducts = findProductsByCategory(visibleProducts, selectedCategory);
  }

  if (minPrice !== '') {
    visibleProducts = findProductsAbovePrice(visibleProducts, Number(minPrice));
  }

  productsList.replaceChildren();
  visibleProducts.forEach((product) =>
    productsList.append(createProductCard(product)),
  );

  document.querySelector('#products-count').textContent =
    visibleProducts.length;
  document.querySelector('#results-caption').textContent =
    selectedCategory || minPrice !== ''
      ? 'Результаты фильтрации'
      : 'Все товары';
  document.querySelector('#empty-state').hidden = visibleProducts.length > 0;
}

function render() {
  renderSelects();
  renderStatistics();
  renderGroups();
  renderProducts();
}

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(productForm);
  const id = Number(formData.get('id'));
  const name = String(formData.get('name') ?? '').trim();
  const price = Number(formData.get('price'));

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    !name ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    showMessage(
      productFormMessage,
      'Проверьте ID, название и цену товара.',
      true,
    );
    return;
  }

  if (products.some((product) => product.id === id)) {
    showMessage(productFormMessage, 'Товар с таким ID уже существует.', true);
    return;
  }

  const submitButton = productForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    await performAsync(() => products.push(new Product(id, name, [], price)));
    saveProducts();
    productForm.reset();
    showMessage(productFormMessage, 'Товар успешно добавлен.');
    render();
  } catch (error) {
    showMessage(productFormMessage, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

categoryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(categoryForm);
  const productId = Number(formData.get('productId'));
  const category = String(formData.get('category') ?? '').trim();
  const product = products.find((item) => item.id === productId);

  if (!product || !category) {
    showMessage(
      categoryFormMessage,
      'Выберите товар и укажите категорию.',
      true,
    );
    return;
  }

  const submitButton = categoryForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    await performAsync(() => product.addCategory(category));
    saveProducts();
    categoryForm.reset();
    showMessage(categoryFormMessage, 'Категория успешно добавлена.');
    render();
  } catch (error) {
    showMessage(categoryFormMessage, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

categoryFilter.addEventListener('change', renderProducts);
priceFilter.addEventListener('input', renderProducts);

document.querySelector('#reset-filters').addEventListener('click', () => {
  categoryFilter.value = '';
  priceFilter.value = '';
  renderProducts();
});

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    products = loadProducts();
    render();
  }
});

render();
