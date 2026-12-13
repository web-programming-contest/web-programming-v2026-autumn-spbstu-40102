const STORAGE_KEY = "lab4-products";

class Product {
  constructor(id, name, categories = [], price) {
    this.id = Number(id);
    this.name = String(name).trim();
    this.categories = [
      ...new Set(
        categories
          .map((category) => String(category).trim())
          .filter(Boolean),
      ),
    ];
    this.price = Number(price);
  }

  addCategory(category) {
    const normalizedCategory = String(category).trim();

    if (!normalizedCategory) {
      throw new Error("Введите название категории.");
    }

    if (this.categories.includes(normalizedCategory)) {
      throw new Error("Такая категория уже есть у товара.");
    }

    this.categories.push(normalizedCategory);
  }

  removeCategory(category) {
    const normalizedCategory = String(category).trim();
    const categoryIndex = this.categories.indexOf(normalizedCategory);

    if (categoryIndex === -1) {
      throw new Error("У этого товара нет такой категории.");
    }

    this.categories.splice(categoryIndex, 1);
  }

  get categoryCount() {
    return this.categories.length;
  }
}

const initialProducts = [
  new Product(1, "Беспроводные наушники", ["Электроника", "Аксессуары"], 3490),
  new Product(2, "Настольная лампа", ["Дом", "Освещение"], 1890),
  new Product(3, "Рюкзак городской", ["Аксессуары", "Одежда"], 4290),
  new Product(4, "Кружка керамическая", ["Дом", "Посуда"], 650),
  new Product(5, "Механическая клавиатура", ["Электроника", "Аксессуары"], 7590),
];

function groupProductsByCategory(products) {
  return products.reduce((groups, product) => {
    product.categories.forEach((category) => {
      if (!groups.has(category)) {
        groups.set(category, []);
      }

      groups.get(category).push(product);
    });

    return groups;
  }, new Map());
}

function getUniqueCategories(products) {
  return [
    ...new Set(products.flatMap((product) => product.categories)),
  ].sort((first, second) => first.localeCompare(second, "ru"));
}

function groupProductsByPriceRange(products) {
  const ranges = [
    { label: "До 1 000 ₽", min: 0, max: 1000 },
    { label: "1 000–3 000 ₽", min: 1000, max: 3000 },
    { label: "3 000–5 000 ₽", min: 3000, max: 5000 },
    { label: "От 5 000 ₽", min: 5000, max: Infinity },
  ];

  return ranges.map((range) => ({
    label: range.label,
    products: products.filter((product) => {
      if (range.min === 0) {
        return product.price <= range.max;
      }

      return product.price > range.min && product.price <= range.max;
    }),
  }));
}

function getProductsByCategory(products, category) {
  return products.filter((product) => product.categories.includes(category));
}

function getProductsAbovePrice(products, price) {
  return products.filter((product) => product.price > Number(price));
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function loadProducts() {
  try {
    const savedProducts = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (Array.isArray(savedProducts)) {
      return savedProducts.map(
        (item) => new Product(item.id, item.name, item.categories, item.price),
      );
    }
  } catch (error) {
    console.warn("Не удалось прочитать сохранённые товары:", error);
  }

  return initialProducts.map(
    (product) =>
      new Product(
        product.id,
        product.name,
        product.categories,
        product.price,
      ),
  );
}

function performAsync(operation) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(operation());
      } catch (error) {
        reject(error);
      }
    }, 250);
  });
}

let products = loadProducts();

if (localStorage.getItem(STORAGE_KEY) === null) {
  saveProducts();
}

const productForm = document.querySelector("#product-form");
const productIdInput = document.querySelector("#product-id");
const productNameInput = document.querySelector("#product-name");
const productPriceInput = document.querySelector("#product-price");
const productFormMessage = document.querySelector("#product-form-message");
const categoryForm = document.querySelector("#category-form");
const categoryProductSelect = document.querySelector("#category-product");
const categoryNameInput = document.querySelector("#category-name");
const categoryFormMessage = document.querySelector("#category-form-message");
const productsList = document.querySelector("#products-list");
const productsCount = document.querySelector("#products-count");
const emptyState = document.querySelector("#empty-state");
const categoryFilter = document.querySelector("#category-filter");
const priceFilter = document.querySelector("#price-filter");
const categoryGroups = document.querySelector("#category-groups");
const priceGroups = document.querySelector("#price-groups");
const resultsCaption = document.querySelector("#results-caption");
const headerProductCount = document.querySelector("#header-product-count");
const headerCategoryCount = document.querySelector("#header-category-count");

function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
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
  element.classList.toggle("error", isError);
}

function renderCategoryOptions() {
  const selectedCategory = categoryFilter.value;
  const selectedProductId = categoryProductSelect.value;
  const categories = getUniqueCategories(products);

  categoryFilter.replaceChildren(new Option("Все категории", ""));

  categories.forEach((category) => {
    categoryFilter.add(new Option(category, category));
  });

  if (categories.includes(selectedCategory)) {
    categoryFilter.value = selectedCategory;
  }

  categoryProductSelect.replaceChildren(
    new Option("Выберите товар", ""),
  );

  products.forEach((product) => {
    categoryProductSelect.add(
      new Option(`${product.name} (ID: ${product.id})`, String(product.id)),
    );
  });

  if (products.some((product) => String(product.id) === selectedProductId)) {
    categoryProductSelect.value = selectedProductId;
  }
}

function renderHeaderStats() {
  headerProductCount.textContent = String(products.length);
  headerCategoryCount.textContent = String(getUniqueCategories(products).length);
}

function renderGroups() {
  categoryGroups.replaceChildren();
  const categoryMap = groupProductsByCategory(products);

  if (categoryMap.size === 0) {
    categoryGroups.append(
      createElement("p", "no-categories", "Категорий пока нет."),
    );
  } else {
    categoryMap.forEach((categoryProducts, category) => {
      const row = createElement("div", "group-row");
      row.append(
        createElement("span", "", category),
        createElement("strong", "", String(categoryProducts.length)),
      );
      categoryGroups.append(row);
    });
  }

  priceGroups.replaceChildren();

  groupProductsByPriceRange(products).forEach((group) => {
    const row = createElement("div", "group-row");
    row.append(
      createElement("span", "", group.label),
      createElement("strong", "", String(group.products.length)),
    );
    priceGroups.append(row);
  });
}

function createCategoryControl(product, action) {
  const isAdd = action === "add";
  const wrapper = createElement(
    "form",
    isAdd ? "card-category-form" : "card-delete-category",
  );
  const input = document.createElement("input");

  input.type = "text";
  input.maxLength = 40;
  input.required = true;
  input.placeholder = isAdd
    ? "Новая категория"
    : "Категория для удаления";
  input.setAttribute(
    "aria-label",
    `${isAdd ? "Новая категория" : "Категория для удаления"}: ${product.name}`,
  );

  const button = createElement(
    "button",
    `button ${isAdd ? "button-primary" : "button-secondary"}`,
    isAdd ? "Добавить категорию" : "Удалить категорию",
  );
  button.type = "submit";
  wrapper.append(input, button);

  wrapper.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;

    try {
      await performAsync(() => {
        if (isAdd) {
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

  return wrapper;
}

function createProductCard(product) {
  const card = createElement("article", "product-card");
  const top = createElement("div", "product-top");

  top.append(
    createElement("span", "product-id", `ID: ${product.id}`),
    createElement(
      "span",
      "product-id",
      `Категорий: ${product.categoryCount}`,
    ),
  );

  card.append(
    top,
    createElement("h3", "", product.name),
    createElement("p", "product-price", formatPrice(product.price)),
    createElement("p", "category-label", "Категории"),
  );

  const tags = createElement("div", "category-tags");

  if (product.categories.length === 0) {
    tags.append(createElement("span", "no-categories", "Категорий нет"));
  } else {
    product.categories.forEach((category) => {
      tags.append(createElement("span", "category-tag", category));
    });
  }

  card.append(
    tags,
    createCategoryControl(product, "add"),
    createCategoryControl(product, "remove"),
  );

  const deleteButton = createElement(
    "button",
    "button button-danger delete-product",
    "Удалить товар",
  );
  deleteButton.type = "button";

  deleteButton.addEventListener("click", async () => {
    deleteButton.disabled = true;

    try {
      await performAsync(() => {
        products = products.filter((item) => item.id !== product.id);
      });

      saveProducts();
      render();
    } catch (error) {
      window.alert(error.message);
    } finally {
      deleteButton.disabled = false;
    }
  });

  card.append(deleteButton);

  return card;
}

function renderProducts() {
  const selectedCategory = categoryFilter.value;
  const minPriceValue = priceFilter.value.trim();
  let visibleProducts = products;

  if (selectedCategory) {
    visibleProducts = getProductsByCategory(
      visibleProducts,
      selectedCategory,
    );
  }

  if (minPriceValue !== "") {
    visibleProducts = getProductsAbovePrice(
      visibleProducts,
      Number(minPriceValue),
    );
  }

  productsList.replaceChildren();
  productsCount.textContent = String(visibleProducts.length);
  resultsCaption.textContent =
    selectedCategory || minPriceValue !== ""
      ? "Результаты фильтрации"
      : "Все товары";
  emptyState.hidden = visibleProducts.length > 0;

  visibleProducts.forEach((product) => {
    productsList.append(createProductCard(product));
  });
}

function render() {
  renderCategoryOptions();
  renderHeaderStats();
  renderGroups();
  renderProducts();
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = Number(productIdInput.value);
  const name = productNameInput.value.trim();
  const price = Number(productPriceInput.value);

  if (!Number.isInteger(id) || id <= 0) {
    showMessage(
      productFormMessage,
      "ID должен быть положительным целым числом.",
      true,
    );
    return;
  }

  if (!name) {
    showMessage(productFormMessage, "Введите название товара.", true);
    return;
  }

  if (
    productPriceInput.value.trim() === "" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    showMessage(productFormMessage, "Введите корректную цену.", true);
    return;
  }

  if (products.some((product) => product.id === id)) {
    showMessage(
      productFormMessage,
      "Товар с таким ID уже существует.",
      true,
    );
    return;
  }

  const submitButton = productForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    await performAsync(() => {
      products.push(new Product(id, name, [], price));
    });

    saveProducts();
    productForm.reset();
    showMessage(productFormMessage, "Товар успешно добавлен.");
    render();
  } catch (error) {
    showMessage(productFormMessage, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

categoryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const productId = Number(categoryProductSelect.value);
  const category = categoryNameInput.value.trim();
  const product = products.find((item) => item.id === productId);

  if (!product) {
    showMessage(categoryFormMessage, "Выберите товар.", true);
    return;
  }

  if (!category) {
    showMessage(categoryFormMessage, "Введите название категории.", true);
    return;
  }

  const submitButton = categoryForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    await performAsync(() => {
      product.addCategory(category);
    });

    saveProducts();
    categoryNameInput.value = "";
    showMessage(categoryFormMessage, "Категория успешно добавлена.");
    render();
    categoryProductSelect.value = String(productId);
  } catch (error) {
    showMessage(categoryFormMessage, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

categoryFilter.addEventListener("change", renderProducts);
priceFilter.addEventListener("input", renderProducts);

document.querySelector("#reset-filters").addEventListener("click", () => {
  categoryFilter.value = "";
  priceFilter.value = "";
  renderProducts();
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    products = loadProducts();
    render();
  }
});

render();
