export class Dish {
  name: string;
  price: number;

  constructor(name: string, price: number) {
    this.name = name;
    this.price = price;
  }
}

export class Restaurant {
  name: string;
  menu: Dish[];

  constructor(name: string, menu: Dish[]) {
    this.name = name;
    this.menu = [...menu];
  }

  get menuSize(): number {
    return this.menu.length;
  }

  addDish(dish: Dish): void {
    this.menu.push(dish);
  }

  removeDish(dishName: string): void {
    const dishIndex = this.menu.findIndex((dish) => dish.name === dishName);

    if (dishIndex !== -1) {
      this.menu.splice(dishIndex, 1);
    }
  }
}

export function groupRestaurantsByMenuSize(
  restaurants: Restaurant[],
): Map<number, Restaurant[]> {
  const groupedRestaurants = new Map<number, Restaurant[]>();

  for (const restaurant of restaurants) {
    const menuSize = restaurant.menuSize;
    const group = groupedRestaurants.get(menuSize);

    if (group) {
      group.push(restaurant);
    } else {
      groupedRestaurants.set(menuSize, [restaurant]);
    }
  }

  return groupedRestaurants;
}

export function getUniqueDishes(restaurants: Restaurant[]): Set<Dish> {
  const uniqueDishes = new Map<string, Dish>();

  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      const key = `${dish.name.trim().toLocaleLowerCase()}\u0000${dish.price}`;

      if (!uniqueDishes.has(key)) {
        uniqueDishes.set(key, dish);
      }
    }
  }

  return new Set(uniqueDishes.values());
}

export function findRestaurantsByDish(
  restaurants: Restaurant[],
  dishName: string,
): Restaurant[] {
  const normalizedDishName = dishName.trim().toLocaleLowerCase();

  return restaurants.filter((restaurant) =>
    restaurant.menu.some(
      (dish) => dish.name.trim().toLocaleLowerCase() === normalizedDishName,
    ),
  );
}

/**
 * Groups dishes into consecutive price intervals of 500 rubles:
 * 0–499, 500–999, 1000–1499, and so on.
 */
export function groupDishesByPriceRange(
  restaurants: Restaurant[],
): Map<string, Dish[]> {
  const groupedDishes = new Map<string, Dish[]>();
  const priceRangeSize = 500;

  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      const rangeStart =
        Math.floor(dish.price / priceRangeSize) * priceRangeSize;
      const rangeEnd = rangeStart + priceRangeSize - 1;
      const rangeLabel = `${rangeStart}–${rangeEnd} руб.`;
      const group = groupedDishes.get(rangeLabel);

      if (group) {
        group.push(dish);
      } else {
        groupedDishes.set(rangeLabel, [dish]);
      }
    }
  }

  return groupedDishes;
}

export function findRestaurantsWithMostExpensiveDish(
  restaurants: Restaurant[],
): Restaurant[] {
  let highestPrice = Number.NEGATIVE_INFINITY;

  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      highestPrice = Math.max(highestPrice, dish.price);
    }
  }

  if (highestPrice === Number.NEGATIVE_INFINITY) {
    return [];
  }

  return restaurants.filter((restaurant) =>
    restaurant.menu.some((dish) => dish.price === highestPrice),
  );
}
