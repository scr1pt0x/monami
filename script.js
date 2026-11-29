const menuButton = document.querySelector(".menu-btn");
const nav = document.querySelector(".primary-nav");
const topbar = document.querySelector(".topbar");
const themeOptions = document.querySelectorAll(".theme-option");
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
    instagramUrl: "https://www.instagram.com/monami.zn/",
    instagramHandle: "@monami.zn",
    address: "ул. Кадырова, 39",
    hoursText: "Круглосуточно",
    mapsUrl: "https://maps.google.com/?q=43.1065,45.7440",
    mapsEmbed: "https://maps.google.com/maps?q=43.1065,45.7440&z=14&output=embed",
  },
  naur: {
    displayName: "Наур",
    phoneText: "+7 (964) 242-92-92",
    phoneHref: "tel:+79642429292",
    whatsappHref: "https://wa.me/79642429292",
    instagramUrl: "https://www.instagram.com/monami.naur/",
    instagramHandle: "@monami.naur",
    address: "г. Наур, ул. Красная, 44 «а»",
    hoursText: "Круглосуточно",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent("Наур, ул. Красная, 44а"),
    mapsEmbed:
      "https://maps.google.com/maps?q=" +
      encodeURIComponent("Наур, ул. Красная, 44а") +
      "&z=16&output=embed",
  },
};
const branchKeys = Object.keys(branchData);
/** Позиции меню подгружаются из menu-data.js (см. scripts/generate-menu-data.mjs). */
const dishData = window.__MONAMI_DISH_DATA__ || {};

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

  if (updateUrl) {
    setBranchToUrl(branchKey);
  }

  window.dispatchEvent(new CustomEvent("monami:branch-changed", { detail: { branchKey } }));
  updateInternalLinksWithBranch(branchKey);
  renderDishPage();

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
  const fallbackDishKey = "anglijskij-zavtrak";

  const resolveDish = () => {
    if (!dishKey) {
      return dishData[fallbackDishKey] || null;
    }
    const d = dishData[dishKey];
    if (!d) {
      return null;
    }
    return d;
  };

  const selectedDishCandidate = resolveDish();
  const currentBranch = document.documentElement.getAttribute("data-branch") || readBranchFromQuery() || readBranchFromStorage();
  const selectedDish =
    selectedDishCandidate &&
    (!selectedDishCandidate.branches || selectedDishCandidate.branches.includes(currentBranch))
      ? selectedDishCandidate
      : null;

  const titleNode = document.querySelector("[data-dish-title]");
  const categoryNode = document.querySelector("[data-dish-category]");
  const descNode = document.querySelector("[data-dish-desc]");
  const weightNode = document.querySelector("[data-dish-weight]");
  const priceNode = document.querySelector("[data-dish-price]");
  const imageNode = document.querySelector("[data-dish-image]");
  const allergenListNode = document.querySelector("[data-dish-allergens]");
  const photo = imageNode?.closest("figure");
  if (photo) photo.hidden = !selectedDish?.image;

  if (!selectedDish) {
    if (titleNode) titleNode.textContent = "Позиция недоступна";
    if (categoryNode) categoryNode.textContent = "";
    if (descNode) {
      descNode.hidden = false;
      descNode.textContent = dishKey
        ? "Эта позиция не показывается на сайте или ссылка устарела. Откройте актуальное меню."
        : "Обновите страницу или откройте меню ещё раз.";
    }
    if (weightNode) weightNode.textContent = "";
    if (priceNode) priceNode.textContent = "";
    if (imageNode) {
      imageNode.removeAttribute("src");
      imageNode.setAttribute("alt", "");
    }
    if (allergenListNode) allergenListNode.innerHTML = "";
    document.title = "monami Cafe — позиция меню";
    return;
  }

  if (titleNode) titleNode.textContent = selectedDish.title;
  if (categoryNode) categoryNode.textContent = selectedDish.category;
  if (descNode) {
    descNode.textContent = selectedDish.desc;
    descNode.hidden = !selectedDish.desc;
  }
  if (weightNode) weightNode.textContent = selectedDish.weight;
  if (priceNode) priceNode.textContent = selectedDish.price;
  if (imageNode) {
    if (selectedDish.image) {
      imageNode.setAttribute("src", selectedDish.image);
    } else {
      imageNode.removeAttribute("src");
    }
    imageNode.setAttribute("alt", selectedDish.image ? selectedDish.imageAlt : "");
  }

  if (allergenListNode) {
    allergenListNode.innerHTML = "";
    (selectedDish.allergens || []).forEach((item) => {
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

let menuQuickNavInitialized = false;
const setupMenuQuickNav = () => {
  if (menuQuickNavInitialized) {
    return;
  }
  const categoryLinks = document.querySelectorAll("[data-menu-link]");
  const categorySections = document.querySelectorAll("[data-menu-section]");
  if (categoryLinks.length === 0 || categorySections.length === 0) {
    return;
  }
  menuQuickNavInitialized = true;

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
};

let scrollFadeObserver = null;
const setupScrollAnimations = () => {
  const animatedBlocks = document.querySelectorAll("[data-animate]");
  if (animatedBlocks.length === 0) {
    return;
  }
  if (!scrollFadeObserver) {
    scrollFadeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            scrollFadeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -5% 0px" }
    );
  }

  animatedBlocks.forEach((item) => {
    if (item.dataset.fadeObserved) {
      return;
    }
    item.dataset.fadeObserved = "1";
    scrollFadeObserver.observe(item);
  });
};

setupMenuQuickNav();
setupScrollAnimations();
window.addEventListener("monami:menu-rendered", () => {
  setupMenuQuickNav();
  setupScrollAnimations();
});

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
