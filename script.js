const menuButton = document.querySelector(".menu-btn");
const nav = document.querySelector(".primary-nav");
const topbar = document.querySelector(".topbar");
const themeOptions = document.querySelectorAll(".theme-option");
const categoryLinks = document.querySelectorAll("[data-menu-link]");
const categorySections = document.querySelectorAll("[data-menu-section]");
const dishPageRoot = document.querySelector("[data-dish-page]");
const branchSwitchButtons = document.querySelectorAll("[data-branch-select]");
const branchModal = document.querySelector("[data-branch-modal]");
const branchModalButtons = document.querySelectorAll("[data-branch-modal-select]");
const branchOpenModalButtons = document.querySelectorAll("[data-branch-open-modal]");

const BRANCH_STORAGE_KEY = "monami-branch";
const BRANCH_PARAM_KEY = "branch";
const branchData = {
  znamenskoe: {
    displayName: "Знаменское",
    phoneText: "+7 (963) 594-15-00",
    phoneHref: "tel:+79635941500",
    whatsappHref: "https://wa.me/79635941500",
    instagramUrl: "https://www.instagram.com/monami_zn?igsh=a2JkZmlyNHBlems5",
    instagramHandle: "@monami_zn",
    address: "ул. Кадырова, 39",
    hoursText: "Круглосуточно",
    mapsUrl: "https://maps.google.com/?q=43.1065,45.7440",
    mapsEmbed: "https://maps.google.com/maps?q=43.1065,45.7440&z=14&output=embed",
  },
  naur: {
    displayName: "Наур",
    phoneText: "+7 (900) 000-20-20",
    phoneHref: "tel:+79000002020",
    whatsappHref: "https://wa.me/79000002020",
    instagramUrl: "https://www.instagram.com/monami_naur/",
    instagramHandle: "@monami_naur",
    address: "Наур, ул. Главная, 5",
    hoursText: "Ежедневно 09:00 - 23:00",
    mapsUrl: "https://maps.google.com/?q=43.6505,45.3119",
    mapsEmbed: "https://maps.google.com/maps?q=43.6505,45.3119&z=14&output=embed",
  },
};
const branchKeys = Object.keys(branchData);
const dishData = {
  "omelet-herbs": {
    category: "Завтраки",
    title: "Французский омлет с травами",
    desc: "Нежный омлет из трех яиц с зеленым маслом и свежей зеленью.",
    weight: "260 г",
    price: "510 ₽",
    allergens: ["Яйцо", "Лактоза"],
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Завтрак с яйцами и тостом",
  },
  "syrniki-berry": {
    category: "Завтраки",
    title: "Сырники с ягодным соусом",
    desc: "Творожные сырники с легким ванильным ароматом и соусом из малины.",
    weight: "290 г",
    price: "480 ₽",
    allergens: ["Глютен", "Лактоза"],
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Блинчики с ягодами",
  },
  "croque-madame": {
    category: "Завтраки",
    title: "Крок-мадам",
    desc: "Тост на бриоши с ветчиной, сыром и соусом бешамель под яйцом.",
    weight: "320 г",
    price: "570 ₽",
    allergens: ["Глютен", "Яйцо", "Лактоза"],
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Сэндвич с яйцом",
  },
  "caesar-chicken": {
    category: "Салаты",
    title: "Цезарь с курицей",
    desc: "Романо, филе курицы, пармезан, соус цезарь и гренки.",
    weight: "280 г",
    price: "620 ₽",
    allergens: ["Глютен", "Яйцо"],
    image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Салат цезарь с курицей",
  },
  "warm-roastbeef-salad": {
    category: "Салаты",
    title: "Теплый салат с ростбифом",
    desc: "Ростбиф средней прожарки, свежие томаты, рукола и медовая заправка.",
    weight: "300 г",
    price: "690 ₽",
    allergens: ["Горчица"],
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Салат с овощами и белком",
  },
  "beef-grill-veg": {
    category: "Горячее",
    title: "Говядина с овощами гриль",
    desc: "Сочная вырезка, запеченные овощи и перечный демиглас.",
    weight: "340 г",
    price: "890 ₽",
    allergens: ["Сельдерей"],
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Стейк с гарниром",
  },
  "risotto-porcini": {
    category: "Горячее",
    title: "Ризотто с белыми грибами",
    desc: "Кремовая текстура риса арборио, белые грибы и выдержанный пармезан.",
    weight: "320 г",
    price: "760 ₽",
    allergens: ["Лактоза"],
    image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Ризотто в миске",
  },
  "truffle-pasta": {
    category: "Горячее",
    title: "Паста с трюфелем",
    desc: "Домашняя паста в сливочном соусе с трюфельной пастой и сыром.",
    weight: "300 г",
    price: "740 ₽",
    allergens: ["Глютен", "Лактоза"],
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Паста на тарелке",
  },
  "panna-cotta-berries": {
    category: "Десерты",
    title: "Панна-котта с ягодами",
    desc: "Итальянский сливочный десерт с натуральным ягодным кули.",
    weight: "180 г",
    price: "420 ₽",
    allergens: ["Лактоза"],
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Сливочный десерт с ягодами",
  },
  "choco-fondant": {
    category: "Десерты",
    title: "Шоколадный фондан",
    desc: "Теплый кекс с жидким центром и шариком ванильного мороженого.",
    weight: "170 г",
    price: "460 ₽",
    allergens: ["Глютен", "Яйцо", "Лактоза"],
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Шоколадный десерт",
  },
  "vanilla-latte": {
    category: "Напитки",
    title: "Латте ванильный",
    desc: "Эспрессо, молоко и натуральный ванильный сироп.",
    weight: "300 мл",
    price: "340 ₽",
    allergens: ["Лактоза"],
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Латте в чашке",
  },
  "citrus-ginger-tea": {
    category: "Напитки",
    title: "Чай авторский цитрус-имбирь",
    desc: "Согревающий чай с цитрусом, имбирем и медом.",
    weight: "450 мл",
    price: "310 ₽",
    allergens: ["Мед"],
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&h=900&q=80",
    imageAlt: "Чай с цитрусом",
  },
};

const readBranchFromQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const branchFromQuery = params.get(BRANCH_PARAM_KEY);
  if (!branchFromQuery || !branchData[branchFromQuery]) {
    return null;
  }
  return branchFromQuery;
};

const readBranchFromStorage = () => {
  const storedBranch = localStorage.getItem(BRANCH_STORAGE_KEY);
  if (!storedBranch || !branchData[storedBranch]) {
    return null;
  }
  return storedBranch;
};

const setBranchToUrl = (branchKey) => {
  const url = new URL(window.location.href);
  url.searchParams.set(BRANCH_PARAM_KEY, branchKey);
  window.history.replaceState({}, "", url.toString());
};

const updateInternalLinksWithBranch = (branchKey) => {
  const anchors = document.querySelectorAll("a[href]");
  anchors.forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) {
      return;
    }
    if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("//")) {
      return;
    }
    if (!href.includes(".html")) {
      return;
    }

    const url = new URL(href, window.location.href);
    if (!url.pathname.endsWith(".html")) {
      return;
    }

    url.searchParams.set(BRANCH_PARAM_KEY, branchKey);
    if (href.startsWith("/")) {
      anchor.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
      return;
    }

    const fileName = url.pathname.split("/").pop() || "index.html";
    anchor.setAttribute("href", `${fileName}${url.search}${url.hash}`);
  });
};

const renderBranchData = (branchKey) => {
  const currentBranch = branchData[branchKey] || branchData.znamenskoe;
  const phoneTextNodes = document.querySelectorAll("[data-branch-phone-text]");
  const phoneLinks = document.querySelectorAll("[data-branch-phone-link]");
  const instagramLinks = document.querySelectorAll("[data-branch-instagram-link]");
  const instagramHandles = document.querySelectorAll("[data-branch-instagram-handle]");
  const whatsappLinks = document.querySelectorAll("[data-branch-whatsapp-link]");
  const addressNodes = document.querySelectorAll("[data-branch-address-text]");
  const mapLinks = document.querySelectorAll("[data-branch-map-link]");
  const mapEmbedNodes = document.querySelectorAll("[data-branch-map-embed]");
  const branchNameNodes = document.querySelectorAll("[data-branch-name]");
  const hoursTextNodes = document.querySelectorAll("[data-branch-hours-text]");

  phoneTextNodes.forEach((node) => {
    node.textContent = currentBranch.phoneText;
  });

  phoneLinks.forEach((link) => {
    link.setAttribute("href", currentBranch.phoneHref);
  });

  instagramLinks.forEach((link) => {
    link.setAttribute("href", currentBranch.instagramUrl);
  });

  instagramHandles.forEach((node) => {
    node.textContent = currentBranch.instagramHandle;
  });

  whatsappLinks.forEach((link) => {
    link.setAttribute("href", currentBranch.whatsappHref);
  });

  addressNodes.forEach((node) => {
    node.textContent = currentBranch.address;
  });

  mapLinks.forEach((link) => {
    link.setAttribute("href", currentBranch.mapsUrl);
  });

  mapEmbedNodes.forEach((node) => {
    node.setAttribute("src", currentBranch.mapsEmbed);
  });

  branchNameNodes.forEach((node) => {
    node.textContent = currentBranch.displayName;
  });

  hoursTextNodes.forEach((node) => {
    node.textContent = currentBranch.hoursText;
  });
};

const setActiveBranchUI = (branchKey) => {
  branchSwitchButtons.forEach((button) => {
    const isActive = button.dataset.branchSelect === branchKey;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
};

const setBranch = (branchKey, options = {}) => {
  if (!branchData[branchKey]) {
    return;
  }
  const currentBranch = branchData[branchKey];
  const { updateUrl = true } = options;

  localStorage.setItem(BRANCH_STORAGE_KEY, branchKey);
  document.documentElement.setAttribute("data-branch", branchKey);
  renderBranchData(branchKey);
  setActiveBranchUI(branchKey);
  branchOpenModalButtons.forEach((button) => {
    button.textContent = currentBranch.displayName;
    button.setAttribute("aria-label", `Сменить филиал: ${currentBranch.displayName}`);
  });
  updateInternalLinksWithBranch(branchKey);

  if (updateUrl) {
    setBranchToUrl(branchKey);
  }

  if (branchModal) {
    branchModal.hidden = true;
  }
};

const applyTheme = (theme) => {
  const normalizedTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", normalizedTheme);
  localStorage.setItem("monami-theme", normalizedTheme);

  themeOptions.forEach((option) => {
    const isActive = option.dataset.themeValue === normalizedTheme;
    option.classList.toggle("active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  });
};

const renderDishPage = () => {
  if (!dishPageRoot) {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const dishKey = params.get("item");
  const fallbackDishKey = "omelet-herbs";
  const selectedDish = dishData[dishKey] || dishData[fallbackDishKey];

  const titleNode = document.querySelector("[data-dish-title]");
  const categoryNode = document.querySelector("[data-dish-category]");
  const descNode = document.querySelector("[data-dish-desc]");
  const weightNode = document.querySelector("[data-dish-weight]");
  const priceNode = document.querySelector("[data-dish-price]");
  const imageNode = document.querySelector("[data-dish-image]");
  const allergenListNode = document.querySelector("[data-dish-allergens]");

  if (titleNode) titleNode.textContent = selectedDish.title;
  if (categoryNode) categoryNode.textContent = selectedDish.category;
  if (descNode) descNode.textContent = selectedDish.desc;
  if (weightNode) weightNode.textContent = selectedDish.weight;
  if (priceNode) priceNode.textContent = selectedDish.price;
  if (imageNode) {
    imageNode.setAttribute("src", selectedDish.image);
    imageNode.setAttribute("alt", selectedDish.imageAlt);
  }

  if (allergenListNode) {
    allergenListNode.innerHTML = "";
    selectedDish.allergens.forEach((item) => {
      const chip = document.createElement("span");
      chip.textContent = item;
      allergenListNode.append(chip);
    });
  }

  document.title = `monami Cafe - ${selectedDish.title}`;
};

const storedTheme = localStorage.getItem("monami-theme");
if (storedTheme) {
  applyTheme(storedTheme);
} else {
  applyTheme("light");
}
renderDishPage();

if (themeOptions.length > 0) {
  themeOptions.forEach((option) => {
    option.addEventListener("click", () => {
      applyTheme(option.dataset.themeValue);
    });
  });
}

const branchFromQuery = readBranchFromQuery();
const branchFromStorage = readBranchFromStorage();
const initialBranch = branchFromQuery || branchFromStorage || branchKeys[0];
setBranch(initialBranch, { updateUrl: Boolean(branchFromQuery) });

if (!branchFromQuery && branchModal) {
  branchModal.hidden = false;
}

branchSwitchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedBranch = button.dataset.branchSelect;
    if (!selectedBranch) {
      return;
    }
    setBranch(selectedBranch);
  });
});

branchModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedBranch = button.dataset.branchModalSelect;
    if (!selectedBranch) {
      return;
    }
    setBranch(selectedBranch);
  });
});

branchOpenModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (branchModal) {
      branchModal.hidden = false;
    }
  });
});

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

if (topbar) {
  window.addEventListener("scroll", () => {
    topbar.classList.toggle("scrolled", window.scrollY > 14);
  });
}

if (categoryLinks.length > 0 && categorySections.length > 0) {
  const updateCategoryHighlight = () => {
    let currentId = categorySections[0].id;
    const offset = 160;

    categorySections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - offset) {
        currentId = section.id;
      }
    });

    categoryLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("is-active", isActive);
      link.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  categoryLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const targetId = link.getAttribute("href");
      if (!targetId) {
        return;
      }

      const targetSection = document.querySelector(targetId);
      if (!targetSection) {
        return;
      }

      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  updateCategoryHighlight();
  window.addEventListener("scroll", updateCategoryHighlight);
}

const animatedBlocks = document.querySelectorAll("[data-animate]");

if (animatedBlocks.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -5% 0px" }
  );

  animatedBlocks.forEach((item) => observer.observe(item));
}

const bookingForm = document.querySelector(".booking-form-v2");
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = bookingForm.querySelector(".submit-btn");
    if (button) {
      button.textContent = "Заявка отправлена";
      button.setAttribute("disabled", "disabled");
    }
  });
}
