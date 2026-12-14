export class Product {
  constructor(id, name, categories, price) {
    this.id = Number(id);
    this.name = String(name).trim();
    this.categories = [
      ...new Set(
        categories.map((category) => String(category).trim()).filter(Boolean),
      ),
    ];
    this.price = Number(price);
  }

  addCategory(category) {
    const normalizedCategory = String(category).trim();

    if (!normalizedCategory) {
      throw new Error('Название категории не может быть пустым.');
    }

    if (this.categories.includes(normalizedCategory)) {
      throw new Error('Такая категория уже добавлена.');
    }

    this.categories.push(normalizedCategory);
  }

  removeCategory(category) {
    const normalizedCategory = String(category).trim();
    const categoryIndex = this.categories.indexOf(normalizedCategory);

    if (categoryIndex === -1) {
      throw new Error('У товара нет такой категории.');
    }

    this.categories.splice(categoryIndex, 1);
  }

  get categoryCount() {
    return this.categories.length;
  }
}

export function groupProductsByCategory(products) {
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

export function getUniqueCategories(products) {
  return [...new Set(products.flatMap((product) => product.categories))].sort(
    (first, second) => first.localeCompare(second, 'ru'),
  );
}

export function groupProductsByPriceRange(products) {
  const ranges = [
    {label: 'До 1 000 ₽', min: 0, max: 1000},
    {label: '1 001–3 000 ₽', min: 1000, max: 3000},
    {label: '3 001–5 000 ₽', min: 3000, max: 5000},
    {label: 'Свыше 5 000 ₽', min: 5000, max: Infinity},
  ];

  return ranges.map((range, index) => ({
    label: range.label,
    products: products.filter((product) => {
      if (index === 0) {
        return product.price <= range.max;
      }

      if (index === ranges.length - 1) {
        return product.price > range.min;
      }

      return product.price > range.min && product.price <= range.max;
    }),
  }));
}

export function findProductsByCategory(products, category) {
  return products.filter((product) => product.categories.includes(category));
}

export function findProductsAbovePrice(products, price) {
  return products.filter((product) => product.price > Number(price));
}
