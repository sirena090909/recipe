// TheMealDB API
// Search by name:  https://www.themealdb.com/api/json/v1/1/search.php?s=
// Random meal:     https://www.themealdb.com/api/json/v1/1/random.php
// Categories:      https://www.themealdb.com/api/json/v1/1/categories.php
// Filter category: https://www.themealdb.com/api/json/v1/1/filter.php?c=
// Details by id:   https://www.themealdb.com/api/json/v1/1/lookup.php?i=

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const SEARCH_URL = BASE_URL + "search.php?s=";
const RANDOM_URL = BASE_URL + "random.php";
const CATEGORIES_URL = BASE_URL + "categories.php";
const FILTER_URL = BASE_URL + "filter.php?c=";
const LOOKUP_URL = BASE_URL + "lookup.php?i=";

const FAV_KEY = "recipe:favorites";
const THEME_KEY = "recipe:theme";

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const randomBtn = document.getElementById("random-btn");
const recipesDiv = document.getElementById("recipes");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");
const categorySelect = document.getElementById("category-select");
const sortSelect = document.getElementById("sort-select");
const favToggle = document.getElementById("fav-toggle");
const themeBtn = document.getElementById("theme-btn");
const modal = document.getElementById("recipe-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");
const toastEl = document.getElementById("toast");

let results = [];          // current list of { id, name, thumb }
let showingFavs = false;
let favorites = readFavorites();
const detailsCache = {};   // id -> full meal object
let toastTimer = null;

// ---------- helpers ----------

// show error
function showError(message) {
  errorEl.textContent = message;
}

// clear error
function clearError() {
  errorEl.textContent = "";
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function readFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function writeFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  } catch (e) {
    console.error(e);
  }
}

// reduce any meal object (search, filter or lookup) to a small card object
function toCard(meal) {
  return { id: meal.idMeal, name: meal.strMeal, thumb: meal.strMealThumb };
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Network error: " + res.status);
  }
  return res.json();
}

// get ingredients list from meal object
function getIngredients(meal) {
  const list = [];

  for (let i = 1; i <= 20; i++) {
    const ing = meal["strIngredient" + i];
    const measure = meal["strMeasure" + i];

    if (ing && ing.trim() !== "") {
      list.push(ing.trim() + (measure && measure.trim() ? " — " + measure.trim() : ""));
    }
  }

  return list;
}

// ---------- render ----------

function isFavorite(id) {
  return favorites.some((f) => f.id === id);
}

function updateFavToggle() {
  favToggle.textContent = "Saved recipes (" + favorites.length + ")";
  favToggle.setAttribute("aria-pressed", String(showingFavs));
}

function visibleRecipes() {
  const list = showingFavs ? favorites.slice() : results.slice();
  return sortRecipes(list);
}

// new function 1: sort the visible list
function sortRecipes(list) {
  const mode = sortSelect.value;
  if (mode === "az") return list.sort((a, b) => a.name.localeCompare(b.name));
  if (mode === "za") return list.sort((a, b) => b.name.localeCompare(a.name));
  return list;
}

// render recipes
function renderRecipes() {
  recipesDiv.innerHTML = "";
  updateFavToggle();

  const meals = visibleRecipes();

  if (!meals.length) {
    statusEl.textContent = showingFavs
      ? "No saved recipes yet. Press Save on a recipe card."
      : "No recipes found. Try another keyword or category.";
    return;
  }

  statusEl.textContent = (showingFavs ? "Saved recipes: " : "Found recipes: ") + meals.length;

  meals.forEach((meal) => {
    const card = document.createElement("article");
    card.className = "card recipe";

    const img = document.createElement("img");
    img.src = meal.thumb + "/preview";
    img.alt = meal.name;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      if (img.src !== meal.thumb) img.src = meal.thumb;
    }, { once: true });

    const body = document.createElement("div");
    body.className = "recipe-body";

    const title = document.createElement("h2");
    title.textContent = meal.name;

    const actions = document.createElement("div");
    actions.className = "recipe-actions";

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn btn-primary";
    viewBtn.textContent = "View recipe";
    viewBtn.addEventListener("click", () => openRecipeModal(meal.id));

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn";
    saveBtn.setAttribute("aria-pressed", String(isFavorite(meal.id)));
    saveBtn.textContent = isFavorite(meal.id) ? "Saved" : "Save";
    saveBtn.addEventListener("click", () => toggleFavorite(meal));

    actions.appendChild(viewBtn);
    actions.appendChild(saveBtn);
    body.appendChild(title);
    body.appendChild(actions);
    card.appendChild(img);
    card.appendChild(body);
    recipesDiv.appendChild(card);
  });
}

function setResults(meals) {
  showingFavs = false;
  results = (meals || []).map(toCard);
  renderRecipes();
}

// ---------- loading ----------

// search recipes by keyword
async function searchRecipes(query) {
  clearError();
  statusEl.textContent = "Searching...";
  recipesDiv.innerHTML = "";
  categorySelect.value = "";

  try {
    const data = await fetchJson(SEARCH_URL + encodeURIComponent(query));
    setResults(data.meals);
  } catch (err) {
    console.error(err);
    showError("Failed to load recipes. Please try again later.");
    statusEl.textContent = "";
  }
}

// load random recipe
async function loadRandomRecipe() {
  clearError();
  statusEl.textContent = "Loading random recipe...";
  recipesDiv.innerHTML = "";
  categorySelect.value = "";

  try {
    const data = await fetchJson(RANDOM_URL);
    setResults(data.meals);
  } catch (err) {
    console.error(err);
    showError("Failed to load a random recipe.");
    statusEl.textContent = "";
  }
}

// new function 2: fill the category list, then filter by category
async function loadCategories() {
  try {
    const data = await fetchJson(CATEGORIES_URL);
    data.categories.forEach((c) => {
      const option = document.createElement("option");
      option.value = c.strCategory;
      option.textContent = c.strCategory;
      categorySelect.appendChild(option);
    });
  } catch (err) {
    console.error(err);
    categorySelect.disabled = true;
  }
}

async function filterByCategory(category) {
  if (!category) {
    searchRecipes(searchInput.value.trim() || "chicken");
    return;
  }

  clearError();
  statusEl.textContent = "Loading " + category + " recipes...";
  recipesDiv.innerHTML = "";

  try {
    const data = await fetchJson(FILTER_URL + encodeURIComponent(category));
    setResults(data.meals);
  } catch (err) {
    console.error(err);
    showError("Failed to load this category.");
    statusEl.textContent = "";
  }
}

// ---------- new function 3: save / unsave favorites ----------

function toggleFavorite(meal) {
  if (isFavorite(meal.id)) {
    favorites = favorites.filter((f) => f.id !== meal.id);
    showToast("Removed from saved recipes");
  } else {
    favorites.unshift({ id: meal.id, name: meal.name, thumb: meal.thumb });
    showToast("Recipe saved");
  }
  writeFavorites();
  renderRecipes();
}

function showFavorites() {
  showingFavs = !showingFavs;
  clearError();
  renderRecipes();
}

// ---------- new function 4: recipe details window ----------

async function getMealDetails(id) {
  if (!detailsCache[id]) {
    const data = await fetchJson(LOOKUP_URL + encodeURIComponent(id));
    if (!data.meals) throw new Error("Recipe not found");
    detailsCache[id] = data.meals[0];
  }
  return detailsCache[id];
}

async function openRecipeModal(id) {
  modalTitle.textContent = "Loading...";
  modalBody.textContent = "";
  if (!modal.open) modal.showModal();

  try {
    const meal = await getMealDetails(id);
    modalTitle.textContent = meal.strMeal;
    modalBody.innerHTML = "";

    const img = document.createElement("img");
    img.src = meal.strMealThumb;
    img.alt = meal.strMeal;

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = [meal.strCategory, meal.strArea].filter(Boolean).join(" · ");

    const ingTitle = document.createElement("h3");
    ingTitle.textContent = "Ingredients";
    const ul = document.createElement("ul");
    ul.className = "ingredients";
    getIngredients(meal).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });

    const actions = document.createElement("div");
    actions.className = "modal-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-primary";
    copyBtn.textContent = "Copy shopping list";
    copyBtn.addEventListener("click", () => copyShoppingList(meal));
    actions.appendChild(copyBtn);

    if (meal.strYoutube) {
      const video = document.createElement("a");
      video.className = "btn";
      video.href = meal.strYoutube;
      video.target = "_blank";
      video.rel = "noopener";
      video.textContent = "Watch video";
      actions.appendChild(video);
    }

    const stepsTitle = document.createElement("h3");
    stepsTitle.textContent = "Instructions";
    const steps = document.createElement("div");
    steps.className = "instructions";
    (meal.strInstructions || "").split(/\r?\n/).filter((p) => p.trim()).forEach((p) => {
      const para = document.createElement("p");
      para.textContent = p.trim();
      steps.appendChild(para);
    });

    modalBody.append(img, meta, ingTitle, ul, actions, stepsTitle, steps);
  } catch (err) {
    console.error(err);
    modalTitle.textContent = "Recipe unavailable";
    modalBody.textContent = "Could not load this recipe. Close this window and try again.";
  }
}

// ---------- new function 5: copy shopping list ----------

async function copyShoppingList(meal) {
  const text =
    "Shopping list for " + meal.strMeal + ":\n" +
    getIngredients(meal).map((item) => "- " + item).join("\n");
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  showToast("Shopping list copied");
}

// ---------- theme ----------

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {}
  themeBtn.textContent = next === "dark" ? "Light mode" : "Dark mode";
}

// ---------- event handlers ----------

searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) {
    showError("Please enter a keyword, e.g. 'chicken'.");
    return;
  }
  searchRecipes(query);
});

randomBtn.addEventListener("click", () => {
  loadRandomRecipe();
});

// trigger search on Enter
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

categorySelect.addEventListener("change", () => filterByCategory(categorySelect.value));
sortSelect.addEventListener("change", renderRecipes);
favToggle.addEventListener("click", showFavorites);
themeBtn.addEventListener("click", toggleTheme);
modalClose.addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close(); // click on the backdrop
});

// ---------- start ----------

themeBtn.textContent = document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode";
loadCategories();
// load some default recipes on start
searchRecipes("chicken");
