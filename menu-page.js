(() => {
  const board = document.querySelector("#monami-menu-board");
  const search = document.querySelector("[data-menu-search]");
  if (!board || !search || board.closest("[data-menu-content]")?.hidden) return;

  const categories = [
    { id: "cat-breakfast", label: "Завтраки", title: "Завтраки" },
    { id: "cat-main", label: "Основные блюда", title: "Основные блюда" },
    { id: "cat-salads", label: "Салаты", title: "Салаты" },
    { id: "cat-sandwiches", label: "Сэндвичи", title: "Сэндвичи и брускетта" },
    { id: "cat-sweet", label: "Десерты", title: "Сладкая кухня" },
    { id: "cat-sides", label: "Гарниры", title: "Гарниры" },
    { id: "cat-drinks", label: "Напитки", title: "Напитки" },
  ];
  const drinks = [
    { id: "hot-coffee", label: "Горячий кофе", title: "Горячий кофе" },
    { id: "shakes", label: "Коктейли", title: "Холодные коктейли" },
    { id: "juice", label: "Фреши", title: "Фреши" },
    { id: "cold-coffee", label: "Холодный кофе", title: "Холодный кофе" },
    { id: "tonic", label: "Тоники", title: "Тоники на основе cold brew" },
    { id: "tea", label: "Чай", title: "Авторские чаи" },
    { id: "lemonade", label: "Лимонады", title: "Лимонады и мохито" },
    { id: "smoothies", label: "Смузи", title: "Смузи" },
  ];

  const categoriesByTitle = new Map(categories.map(({ id, title }) => [title, id]));
  const drinksByTitle = new Map(drinks.map(({ id, title }) => [title, id]));
  const allowed = (value, options) => options.some(({ id }) => id === value) ? value : "";
  const categoryFromHash = () => allowed(location.hash.slice(1), categories);
  const queryParams = () => new URLSearchParams(location.search);
  const normalize = (text) => text.toLocaleLowerCase("ru")
    .replace(/ё/g, "е")
    .replace(/(^|[^a-z0-9])[1iіӏ](?=[а-я])/g, "$1")
    .replace(/[^а-яa-z0-9]+/g, " ")
    .trim();
  const status = document.querySelector("[data-menu-status]");
  const filters = document.querySelector("[data-menu-filters]");
  const drinkFilters = document.querySelector("[data-drink-filters]");
  const input = search.querySelector("input");
  const clear = search.querySelector("[data-search-clear]");
  const toolbar = document.querySelector(".menu-tools");
  const pluralRules = new Intl.PluralRules("ru");
  let category = categoryFromHash();
  let drink = allowed(queryParams().get("drink"), drinks);
  let urlTimer;
  input.value = (queryParams().get("q") || "").slice(0, 120);

  function buildFilters(container, options, defaultLabel) {
    container.innerHTML = [{ id: "", label: defaultLabel }, ...options].map(({ id, label }) =>
      `<button class="filter-button" type="button" data-filter="${id}">${label}</button>`
    ).join("");
  }

  function highlightFilters(container, selected) {
    container.querySelectorAll("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(selected === button.dataset.filter));
    });
  }

  function revealSelectedFilter(container) {
    const selected = container.querySelector('[aria-pressed="true"]');
    if (!selected || container.hidden) return;
    const visible = container.getBoundingClientRect();
    const chip = selected.getBoundingClientRect();
    if (chip.left < visible.left + 4) container.scrollLeft += chip.left - visible.left - 4;
    else if (chip.right > visible.right - 4) container.scrollLeft += chip.right - visible.right + 4;
  }

  function setUrl() {
    clearTimeout(urlTimer);
    const url = new URL(location.href);
    const query = input.value.trim();
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (category === "cat-drinks" && drink) url.searchParams.set("drink", drink);
    else url.searchParams.delete("drink");
    url.hash = category;
    history.replaceState(null, "", url);
  }

  function grid(items, context) {
    return `<div class="dish-grid">${items.map(([slug, dish]) => Monami.dishCard(slug, dish, context)).join("")}</div>`;
  }

  function render() {
    const query = input.value.trim();
    const words = normalize(query).split(" ").filter(Boolean);
    const context = { query, category, drink: category === "cat-drinks" ? drink : "" };
    const selectedDrink = category === "cat-drinks" && drink;
    const available = Monami.visibleDishes();

    clear.hidden = !input.value;
    highlightFilters(filters, category);
    highlightFilters(drinkFilters, drink);
    drinkFilters.hidden = category !== "cat-drinks";

    if (available.length === 0) {
      status.textContent = "";
      board.innerHTML = '<p class="loading-message">Меню не загрузилось. Обновите страницу.</p>';
      return;
    }

    const items = available.filter(([, dish]) => {
      const drinkId = drinksByTitle.get(dish.category);
      const group = drinkId ? "cat-drinks" : categoriesByTitle.get(dish.category);
      if (category && group !== category) return false;
      if (selectedDrink && drinkId !== selectedDrink) return false;
      if (!words.length) return true;
      const text = normalize(`${dish.title} ${dish.category} ${dish.desc}`);
      return words.every((word) => text.includes(word));
    });
    const endings = { one: "позиция", few: "позиции", many: "позиций", other: "позиций" };
    status.textContent = items.length
      ? `${items.length} ${endings[pluralRules.select(items.length)]}`
      : "Ничего не найдено";

    if (items.length === 0) {
      board.innerHTML = `<div class="empty-state">
        <p>Попробуйте другой запрос или выберите другую категорию.</p>
        <button class="button button-outline" type="button" data-reset-menu>Сбросить фильтры</button>
      </div>`;
      return;
    }

    board.innerHTML = categories.map((group) => {
      if (group.id === "cat-drinks") {
        const sections = drinks.map((type) => {
          const groupItems = items.filter(([, dish]) => dish.category === type.title);
          return groupItems.length ? `<div class="menu-drink-section">
            <h3 class="subcategory-title">${type.title}</h3>
            ${grid(groupItems, context)}
          </div>` : "";
        }).join("");
        return sections ? `<section class="menu-category" id="cat-drinks">
          <h2>Напитки</h2>${sections}
        </section>` : "";
      }
      const groupItems = items.filter(([, dish]) => dish.category === group.title);
      return groupItems.length ? `<section class="menu-category" id="${group.id}">
        <h2>${group.title}</h2>${grid(groupItems, context)}
      </section>` : "";
    }).join("");
  }

  function applyFilter() {
    setUrl();
    render();
    revealSelectedFilter(filters);
    revealSelectedFilter(drinkFilters);
    const offset = board.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 36;
    if (offset < -36) window.scrollBy({ top: offset, behavior: "auto" });
  }

  buildFilters(filters, categories, "Всё меню");
  buildFilters(drinkFilters, drinks, "Все напитки");

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    category = button.dataset.filter;
    drink = "";
    applyFilter();
  });
  drinkFilters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    drink = button.dataset.filter;
    applyFilter();
  });
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    input.blur();
  });
  search.addEventListener("input", () => {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(setUrl, 180);
    render();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    applyFilter();
    input.focus();
  });
  board.addEventListener("click", (event) => {
    if (!event.target.closest("[data-reset-menu]")) return;
    input.value = category = drink = "";
    applyFilter();
    input.focus();
  });
  window.addEventListener("monami:branch-changed", render);
  window.addEventListener("hashchange", () => {
    category = categoryFromHash();
    drink = allowed(queryParams().get("drink"), drinks);
    render();
    revealSelectedFilter(filters);
    revealSelectedFilter(drinkFilters);
  });

  render();
  revealSelectedFilter(filters);
  revealSelectedFilter(drinkFilters);
})();
