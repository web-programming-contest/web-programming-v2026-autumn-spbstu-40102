export class Recipe {
  constructor(title, ingredients, steps) {
    this.title = title;
    this.ingredients = ingredients;
    this.steps = steps;
  }

  addIngredient(ingredient) {
    this.ingredients.push(ingredient);
  }

  removeIngredient(ingredient) {
    const index = this.ingredients.indexOf(ingredient);
    if (index !== -1) {
      this.ingredients.splice(index, 1);
    }
  }

  addStep(step) {
    this.steps.push(step);
  }

  removeStep(step) {
    const index = this.steps.indexOf(step);
    if (index !== -1) {
      this.steps.splice(index, 1);
    }
  }

  get ingredientCount() {
    return this.ingredients.length;
  }

  get stepsCount() {
    return this.steps.length;
  }
}

export function groupRecipesByIngredientCount(recipes) {
  const result = new Map();
  for (const recipe of recipes) {
    const ingredientsCount = recipe.ingredientCount;
    if (!result.has(ingredientsCount)) {
      result.set(ingredientsCount, []);
    }
    result.get(ingredientsCount).push(recipe);
  }
  return result;
}

export function getUniqueIngredients(recipes) {
  return [...new Set(recipes.flatMap((r) => r.ingredients))];
}

export function findRecipesByIngredient(recipes, ingredient) {
  return recipes.filter((recipe) => recipe.ingredients.includes(ingredient));
}

export function groupRecipesByStepCount(recipes) {
  const result = new Map();
  for (const recipe of recipes) {
    const stepsCount = recipe.steps.length;
    if (!result.has(stepsCount)) {
      result.set(stepsCount, []);
    }
    result.get(stepsCount).push(recipe);
  }
  return result;
}

export function getRecipeTitles(recipes) {
  return recipes.map((recipe) => recipe.title);
}

export {
  groupRecipesByIngredientCount as groupByIngredientsCount,
  getUniqueIngredients as uniqueIngredients,
  findRecipesByIngredient as recipesByIngredient,
  groupRecipesByStepCount as groupByStepsCount,
  getRecipeTitles as getRecipeNames,
  getRecipeTitles as recipesNames,
};
