import {Recipe} from './model.js';

const form = document.querySelector('[data-testid="entity-form"]');
const recipeList = document.querySelector('[data-testid="entity-list"]');
const STORAGE_KEY = 'recipes';
const LEGACY_STORAGE_KEY = 'recipe-book';

function loadRecipes() {
  const savedRecipes =
    localStorage.getItem(STORAGE_KEY) ??
    localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!savedRecipes) {
    return [];
  }

  return JSON.parse(savedRecipes).map(
    (recipe) => new Recipe(recipe.title, recipe.ingredients, recipe.steps),
  );
}

const recipes = loadRecipes();

function saveRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function createActionButton(text, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.dataset.action = action;
  if (action === 'delete') {
    button.dataset.testid = 'delete-entity';
  }
  return button;
}

function createRecipeCard(recipe) {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.testid = 'entity-card';

  const title = document.createElement('h2');
  title.textContent = recipe.title;

  const ingredientsHeading = document.createElement('h3');
  ingredientsHeading.className = 'card-heading-ingredients';
  ingredientsHeading.textContent = `Ингредиенты (${recipe.ingredientCount})`;

  const ingredients = document.createElement('ul');
  recipe.ingredients.forEach((ingredient) => {
    const item = document.createElement('li');
    item.textContent = ingredient;
    ingredients.append(item);
  });

  const stepsHeading = document.createElement('h3');
  stepsHeading.className = 'card-heading-steps';
  stepsHeading.textContent = `Шаги (${recipe.stepsCount})`;

  const steps = document.createElement('ol');
  recipe.steps.forEach((step) => {
    const item = document.createElement('li');
    item.textContent = step;
    steps.append(item);
  });

  const ingredientActions = document.createElement('div');
  ingredientActions.className = 'card-actions';
  ingredientActions.append(
    createActionButton('Добавить ингредиент', 'add-ingredient'),
    createActionButton('Удалить ингредиент', 'remove-ingredient'),
  );

  const stepActions = document.createElement('div');
  stepActions.className = 'card-actions';
  stepActions.append(
    createActionButton('Добавить шаг', 'add-step'),
    createActionButton('Удалить шаг', 'remove-step'),
  );

  const deleteActions = document.createElement('div');
  deleteActions.className = 'card-actions card-actions-delete';
  deleteActions.append(createActionButton('Удалить рецепт', 'delete'));

  card.append(
    title,
    ingredientsHeading,
    ingredients,
    ingredientActions,
    stepsHeading,
    steps,
    stepActions,
    deleteActions,
  );

  return card;
}

function renderRecipes() {
  recipeList.replaceChildren();
  recipes.forEach((recipe) => {
    recipeList.append(createRecipeCard(recipe));
  });
}

function updateAsync(update) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        update();
        saveRecipes();
        renderRecipes();
        resolve();
      } catch (error) {
        reject(error);
      }
    }, 300);
  }).catch((error) => {
    console.error('Не удалось обновить список рецептов.', error);
    alert('Не удалось сохранить изменения.');
  });
}

recipeList.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) {
    return;
  }

  const card = btn.closest('[data-testid="entity-card"]');
  const index = [...recipeList.children].indexOf(card);
  const recipe = recipes[index];
  if (!recipe) {
    return;
  }

  const action = btn.dataset.action;

  if (action === 'delete') {
    updateAsync(() => {
      const recipeIndex = recipes.indexOf(recipe);
      if (recipeIndex !== -1) {
        recipes.splice(recipeIndex, 1);
      }
    });
  } else if (action === 'add-ingredient') {
    const value = prompt('Новый ингредиент:');
    if (value && value.trim()) {
      updateAsync(() => recipe.addIngredient(value.trim()));
    }
  } else if (action === 'remove-ingredient') {
    const value = prompt(
      `Ингредиенты: ${recipe.ingredients.join(', ')}\nЧто удалить?`,
    );
    if (value) {
      updateAsync(() => recipe.removeIngredient(value.trim()));
    }
  } else if (action === 'add-step') {
    const value = prompt('Новый шаг:');
    if (value && value.trim()) {
      updateAsync(() => recipe.addStep(value.trim()));
    }
  } else if (action === 'remove-step') {
    const value = prompt(
      `Шаги:\n${recipe.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nНомер удаляемого шага?`,
    );
    const stepIndex = Number(value) - 1;
    if (
      Number.isInteger(stepIndex) &&
      stepIndex >= 0 &&
      stepIndex < recipe.steps.length
    ) {
      updateAsync(() => recipe.steps.splice(stepIndex, 1));
    }
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = form.elements.title.value.trim();
  const ingredients = form.elements.ingredients.value
    .split(/\r?\n|,/)
    .map((ingredient) => ingredient.trim())
    .filter(Boolean);
  const steps = form.elements.steps.value
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter(Boolean);

  if (!title) {
    alert('Укажите название рецепта.');
    return;
  }

  updateAsync(() => {
    recipes.push(new Recipe(title, ingredients, steps));
  });
  form.reset();
});

renderRecipes();
