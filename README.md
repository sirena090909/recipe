# Recipe App

A web app for finding recipes by keyword, by category or at random. Each recipe opens in a window with the photo, ingredients, step-by-step instructions and a video link.

**Author:** Sirena Mansurova, SCA 25C
**Live demo:** [add your link here]

## Features

- Search recipes by keyword (for example `chicken` or `pasta`)
- **Random recipe** button
- Filter by **category**, loaded from the API
- Sort results: default, A–Z or Z–A
- Save favorite recipes and view them under **Saved recipes**
- Recipe window with photo, ingredients, instructions and a video link
- Copy a shopping list of the ingredients
- Light and dark theme, remembered between visits
- Works on desktop and mobile

## The 5 added JavaScript functions

| Function | What it does |
| --- | --- |
| `sortRecipes()` | Sorts the visible recipes: default, A–Z or Z–A |
| `filterByCategory()` (with `loadCategories()`) | Fills the category list from the API and filters by it |
| `toggleFavorite()` (with `showFavorites()`) | Saves or removes a recipe and shows the saved list |
| `openRecipeModal()` | Opens the recipe window with full details |
| `copyShoppingList()` | Copies the ingredients as a shopping list |

## Technologies

- HTML5, CSS3, JavaScript (no frameworks, no build step)
- `fetch()` for API requests
- `localStorage` for favorites and theme
- Native `<dialog>` element for the recipe window
- Google Fonts: Fraunces and DM Sans

## API

[TheMealDB](https://www.themealdb.com/api.php) (free test key `1`)

```
Base: https://www.themealdb.com/api/json/v1/1/

search.php?s=<keyword>     search by name
random.php                 random recipe
categories.php             list of categories
filter.php?c=<category>    recipes in a category
lookup.php?i=<id>          full recipe by id
```

## Project structure

```
index.html   page structure and recipe window
style.css    design, themes, responsive layout
script.js    API requests and all functions
README.md    this file
```

## How to run

1. Download or clone the project.
2. Open `index.html` in a browser. No server or installation is needed.
3. An internet connection is required to load recipes, photos and fonts.

## Notes

- Saved recipes and theme are stored only in your browser.
- Category results from the API contain only a name and a photo, so full details are loaded when you open a recipe.
