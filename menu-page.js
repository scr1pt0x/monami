/**
 * Строит разметку меню на menu.html из window.__MONAMI_DISH_DATA__.
 */
(function () {
  const DISH_IMG_BASE = "https://images.unsplash.com";
  const MENU_SECTIONS = [
    { id: "cat-breakfast", title: "Завтраки", note: "", categories: ["Завтраки"] },
    { id: "cat-main", title: "Основные блюда", note: "", categories: ["Основные блюда"] },
    { id: "cat-salads", title: "Салаты", note: "", categories: ["Салаты"] },
    {
      id: "cat-sandwiches",
      title: "Сэндвичи и брускетта",
      note: "",
      categories: ["Сэндвичи и брускетта"],
    },
    { id: "cat-sweet", title: "Сладкая кухня", note: "", categories: ["Сладкая кухня"] },
    { id: "cat-sides", title: "Гарниры", note: "", categories: ["Гарниры"] },
    {
      id: "cat-drinks",
      title: "Напитки",
      note: "Кофе, чай, лимонады и смузи",
      subsections: [
        { title: "Горячий кофе", categories: ["Горячий кофе"] },
        { title: "Холодные молочные коктейли", categories: ["Холодные коктейли"] },
        { title: "Фреши", categories: ["Фреши"] },
        { title: "Холодный кофе, шоты и эспрессо-тоники", categories: ["Холодный кофе"] },
        { title: "Тоники cold brew", categories: ["Тоники на основе cold brew"] },
        { title: "Авторские чаи и глинтвейн", categories: ["Авторские чаи"] },
        { title: "Лимонады", categories: ["Лимонады и мохито"] },
        { title: "Смузи", categories: ["Смузи"] },
      ],
    },
  ];

  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");

  const getCurrentBranch = () => {
    const activeBranch = document.documentElement.getAttribute("data-branch");
    const branchFromQuery = new URLSearchParams(window.location.search).get("branch");
    return activeBranch || branchFromQuery || localStorage.getItem("monami-branch") || "znamenskoe";
  };

  const filterByBranch = (data, branch) =>
    Object.fromEntries(
      Object.entries(data).filter(([, dish]) => !dish.branches || dish.branches.includes(branch))
    );

  const thumbUrl = (src) => {
    if (!src || !src.includes(DISH_IMG_BASE)) {
      return src;
    }
    return src.replace("w=1200&h=900", "w=800&h=600");
  };

  const buildAllergens = (items) => {
    if (!items.length) {
      return "";
    }
    return `<div class="allergen-list">${items.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`;
  };

  const buildCard = (slug, dish) => {
    const label = `Открыть страницу: ${dish.title}`;
    const allergens = dish.allergens && dish.allergens.length ? buildAllergens(dish.allergens) : "";
    const photo = dish.image
      ? `<div class="dish-photo">
                  <img src="${esc(thumbUrl(dish.image))}" alt="${esc(dish.imageAlt || dish.title)}" width="800" height="600" loading="lazy" decoding="async" />
                </div>`
      : "";
    const description = dish.desc ? `<p class="dish-desc">${esc(dish.desc)}</p>` : "";
    const volume = dish.weight ? `<span>${esc(dish.weight)}</span>` : "";
    const meta = volume || allergens ? `<div class="dish-meta">${volume}${allergens}</div>` : "";
    return `<a class="dish-card" href="dish.html?item=${esc(slug)}" aria-label="${esc(label)}">
                ${photo}
                <div class="dish-body">
                  <div class="dish-top">
                    <h3>${esc(dish.title)}</h3>
                    <p class="dish-price">${esc(dish.price)}</p>
                  </div>
                  ${description}
                  ${meta}
                </div>
              </a>`;
  };

  const collectByCategories = (data, categories) => {
    const out = [];
    for (const [slug, dish] of Object.entries(data)) {
      if (categories.includes(dish.category)) {
        out.push([slug, dish]);
      }
    }
    return out;
  };

  const renderSectionCards = (data, categories) => {
    const pairs = collectByCategories(data, categories);
    if (!pairs.length) {
      return "";
    }
    return `<div class="dish-grid">${pairs.map(([slug, dish]) => buildCard(slug, dish)).join("")}</div>`;
  };

  const renderMenuBoard = (root, data) => {
    if (!data || !Object.keys(data).length) {
      root.innerHTML = "<p>Меню временно недоступно.</p>";
      return;
    }

    const html = MENU_SECTIONS.map((section) => {
      if (section.subsections) {
        const subHtml = section.subsections
          .map((sub) => {
            const grid = renderSectionCards(data, sub.categories);
            if (!grid) {
              return "";
            }
            return `<h3 class="menu-subcategory">${esc(sub.title)}</h3>${grid}`;
          })
          .join("");
        if (!subHtml.trim()) {
          return "";
        }
        const note = section.note ? `<p class="menu-category-note">${esc(section.note)}</p>` : "";
        return `<section id="${esc(section.id)}" class="menu-category" data-menu-section>
            <div class="menu-category-head">
              <h2>${esc(section.title)}</h2>
              ${note}
            </div>
            ${subHtml}
          </section>`;
      }

      const grid = renderSectionCards(data, section.categories);
      if (!grid) {
        return "";
      }
      const note = section.note ? `<p class="menu-category-note">${esc(section.note)}</p>` : "";
      return `<section id="${esc(section.id)}" class="menu-category" data-menu-section>
          <div class="menu-category-head">
            <h2>${esc(section.title)}</h2>
            ${note}
          </div>
          ${grid}
        </section>`;
    }).join("");

    root.innerHTML = html;
    window.dispatchEvent(new CustomEvent("monami:menu-rendered"));
  };

  function initMenuPage() {
    const root = document.getElementById("monami-menu-board");
    if (!root) {
      return;
    }
    const data = window.__MONAMI_DISH_DATA__;
    if (!data) {
      root.innerHTML =
        "<p class=\"menu-load-error\">Не удалось загрузить данные меню. Обновите страницу или проверьте подключение.</p>";
      return;
    }
    renderMenuBoard(root, filterByBranch(data, getCurrentBranch()));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMenuPage);
  } else {
    initMenuPage();
  }

  window.addEventListener("monami:branch-changed", initMenuPage);
})();
