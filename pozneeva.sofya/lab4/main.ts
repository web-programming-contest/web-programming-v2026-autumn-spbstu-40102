import {Dish, Restaurant} from './model.js';

interface StoredDish {
  name: string;
  price: number;
}

interface StoredRestaurant {
  name: string;
  menu: StoredDish[];
}

let restaurants: Restaurant[] = loadRestaurants();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStoredDish(value: unknown): value is StoredDish {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.name === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price)
  );
}

function isStoredRestaurant(value: unknown): value is StoredRestaurant {
  if (!isRecord(value) || typeof value.name !== 'string') {
    return false;
  }

  return (
    Array.isArray(value.menu) &&
    value.menu.every((dish: unknown) => isStoredDish(dish))
  );
}

function loadRestaurants(): Restaurant[] {
  const savedData = localStorage.getItem('restaurants');

  if (!savedData) {
    return [];
  }

  try {
    const parsedData: unknown = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData
      .filter((item: unknown): item is StoredRestaurant =>
        isStoredRestaurant(item),
      )
      .map(
        (item) =>
          new Restaurant(
            item.name,
            item.menu.map((dish) => new Dish(dish.name, dish.price)),
          ),
      );
  } catch {
    return [];
  }
}

function saveRestaurants(): void {
  localStorage.setItem('restaurants', JSON.stringify(restaurants));
}

function addRestaurantAsync(restaurant: Restaurant): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      restaurants.push(restaurant);
      resolve();
    }, 250);
  });
}

function removeRestaurantAsync(restaurant: Restaurant): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      restaurants = restaurants.filter(
        (currentRestaurant) => currentRestaurant !== restaurant,
      );
      resolve();
    }, 250);
  });
}

function addDishAsync(restaurant: Restaurant, dish: Dish): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      restaurant.addDish(dish);
      resolve();
    }, 250);
  });
}

function removeDishAsync(
  restaurant: Restaurant,
  dishName: string,
): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      restaurant.removeDish(dishName);
      resolve();
    }, 250);
  });
}

async function loadRestaurantCard(): Promise<HTMLLIElement> {
  const response = await fetch('./components/restaurantCard.html');

  if (!response.ok) {
    throw new Error('Не удалось загрузить шаблон карточки ресторана');
  }

  const html = await response.text();
  const template = document.createElement('template');
  template.innerHTML = html.trim();

  const card = template.content.firstElementChild;

  if (!(card instanceof HTMLLIElement)) {
    throw new Error('Шаблон карточки ресторана должен содержать элемент li');
  }

  return card;
}

async function addDish(restaurant: Restaurant): Promise<void> {
  const response = await fetch('./components/dishForm.html');

  if (!response.ok) {
    throw new Error('Не удалось загрузить форму добавления блюда');
  }

  const html = await response.text();
  const template = document.createElement('template');
  template.innerHTML = html.trim();

  const dialog =
    template.content.querySelector<HTMLDialogElement>('.dish-dialog');
  const form = template.content.querySelector<HTMLFormElement>('.dish-form');
  const cancelButton =
    template.content.querySelector<HTMLButtonElement>('.cancel-button');

  if (!dialog || !form || !cancelButton) {
    throw new Error('Не удалось найти элементы формы добавления блюда');
  }

  document.body.append(dialog);
  dialog.showModal();

  const closeDialog = (): void => {
    dialog.close();
    dialog.remove();
  };

  cancelButton.addEventListener('click', closeDialog);

  form.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();

    const formData = new FormData(form);
    const dishName = String(formData.get('dishName') ?? '').trim();
    const dishPrice = Number(formData.get('dishPrice'));

    if (!dishName || !Number.isFinite(dishPrice) || dishPrice < 0) {
      return;
    }

    await addDishAsync(restaurant, new Dish(dishName, dishPrice));
    closeDialog();
    await updateInterface();
  });
}

function displayMenu(restaurant: Restaurant, menuList: HTMLUListElement): void {
  menuList.replaceChildren();

  for (const dish of restaurant.menu) {
    const listItem = document.createElement('li');
    const dishInfo = document.createElement('span');
    const deleteButton = document.createElement('button');

    dishInfo.textContent = `${dish.name} — ${dish.price} руб.`;
    deleteButton.type = 'button';
    deleteButton.className = 'delete-dish';
    deleteButton.textContent = 'Удалить блюдо';

    deleteButton.addEventListener('click', async () => {
      await removeDishAsync(restaurant, dish.name);
      await updateInterface();
    });

    listItem.append(dishInfo, deleteButton);
    menuList.append(listItem);
  }
}

async function createRestaurantCard(
  restaurant: Restaurant,
): Promise<HTMLLIElement> {
  const card = await loadRestaurantCard();
  const name = card.querySelector<HTMLHeadingElement>('.restaurant-name');
  const count = card.querySelector<HTMLElement>('.menu-count-value');
  const showMenuButton = card.querySelector<HTMLButtonElement>('.show-menu');
  const hideMenuButton = card.querySelector<HTMLButtonElement>('.hide-menu');
  const insertDishButton =
    card.querySelector<HTMLButtonElement>('.insert-dish');
  const menuList = card.querySelector<HTMLUListElement>('.menu-list');
  const deleteRestaurantButton = card.querySelector<HTMLButtonElement>(
    '[data-testid="delete-entity"]',
  );

  if (
    !name ||
    !count ||
    !showMenuButton ||
    !hideMenuButton ||
    !insertDishButton ||
    !menuList ||
    !deleteRestaurantButton
  ) {
    throw new Error('Не удалось найти необходимые элементы карточки ресторана');
  }

  name.textContent = restaurant.name;
  count.textContent = String(restaurant.menuSize);
  displayMenu(restaurant, menuList);

  showMenuButton.addEventListener('click', () => {
    menuList.hidden = false;
    showMenuButton.hidden = true;
    hideMenuButton.hidden = false;
  });

  hideMenuButton.addEventListener('click', () => {
    menuList.hidden = true;
    hideMenuButton.hidden = true;
    showMenuButton.hidden = false;
  });

  insertDishButton.addEventListener('click', async () => {
    await addDish(restaurant);
  });

  deleteRestaurantButton.addEventListener('click', async () => {
    await removeRestaurantAsync(restaurant);
    await updateInterface();
  });

  return card;
}

async function displayRestaurants(): Promise<void> {
  const restaurantList = document.querySelector<HTMLUListElement>(
    '[data-testid="entity-list"]',
  );

  if (!restaurantList) {
    throw new Error('Не найден список ресторанов');
  }

  restaurantList.replaceChildren();

  for (const restaurant of restaurants) {
    const card = await createRestaurantCard(restaurant);
    restaurantList.append(card);
  }
}

async function updateInterface(): Promise<void> {
  await displayRestaurants();
  saveRestaurants();
}

async function main(): Promise<void> {
  const restaurantForm = document.querySelector<HTMLFormElement>(
    '[data-testid="entity-form"]',
  );
  const showRestaurantsButton =
    document.querySelector<HTMLButtonElement>('#showRestaurants');
  const hideRestaurantsButton =
    document.querySelector<HTMLButtonElement>('#hideRestaurants');
  const restaurantList = document.querySelector<HTMLUListElement>(
    '[data-testid="entity-list"]',
  );

  if (
    !restaurantForm ||
    !showRestaurantsButton ||
    !hideRestaurantsButton ||
    !restaurantList
  ) {
    throw new Error('Не удалось найти основные элементы страницы');
  }

  restaurantForm.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();

    const formData = new FormData(restaurantForm);
    const restaurantName = String(formData.get('name') ?? '').trim();

    if (!restaurantName) {
      return;
    }

    await addRestaurantAsync(new Restaurant(restaurantName, []));
    restaurantForm.reset();
    await updateInterface();
  });

  showRestaurantsButton.addEventListener('click', () => {
    restaurantList.hidden = false;
    showRestaurantsButton.hidden = true;
    hideRestaurantsButton.hidden = false;
  });

  hideRestaurantsButton.addEventListener('click', () => {
    restaurantList.hidden = true;
    hideRestaurantsButton.hidden = true;
    showRestaurantsButton.hidden = false;
  });

  await updateInterface();
}

void main();
