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
    mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=43.672252%2C45.110708",
    mapsEmbed: "https://maps.google.com/maps?q=43.672252,45.110708&z=17&output=embed",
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

const Monami = (() => {
  const releaseVersion = "20261129-4";
  if (document.querySelector(".topbar")) {
    const currentPage = new URL(window.location.href);
    // Old HTML used timestamped asset URLs, so its next load reaches this recovery code.
    if (currentPage.searchParams.get("v") !== releaseVersion) {
      currentPage.searchParams.set("v", releaseVersion);
      window.location.replace(currentPage.href);
    }
    return;
  }

  const branchKey = "monami-branch";
  const data = window.__MONAMI_DISH_DATA__ || {};
  const branchPickers = document.querySelectorAll("[data-branch-picker]");
  const themeButton = document.querySelector("[data-theme-toggle]");
  const params = new URLSearchParams(window.location.search);
  const validBranch = (key) => Object.hasOwn(branchData, key);
  const menuBranchChoice = document.querySelector("[data-menu-branch-choice]");

  const readPreference = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const savePreference = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Browsing remains available when local storage is unavailable.
    }
  };

  const requestedBranch = params.get("branch");
  const savedBranch = readPreference(branchKey);
  let activeBranch = validBranch(requestedBranch) ? requestedBranch : savedBranch;
  if (!validBranch(activeBranch)) activeBranch = "znamenskoe";

  const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

  const visibleDishes = () => Object.entries(data).filter(
    ([, dish]) => !dish.branches || dish.branches.includes(activeBranch)
  );

  const setText = (selector, text) => {
    document.querySelectorAll(selector).forEach((node) => {
      node.textContent = text;
    });
  };
  const setLink = (selector, href) => {
    document.querySelectorAll(selector).forEach((node) => {
      node.setAttribute("href", href);
    });
  };

  function dishUrl(slug, context = {}) {
    const links = new URLSearchParams({ item: slug, branch: activeBranch, v: releaseVersion });
    if (context.query) links.set("q", context.query);
    if (context.category) links.set("section", context.category);
    if (context.drink) links.set("drink", context.drink);
    return `dish.html?${links}`;
  }

  function dishCard(slug, dish, context = {}, brief = false) {
    const thumbnails = dish.thumbnails || [];
    const src = thumbnails[0]?.src || dish.image;
    const srcset = thumbnails.map(({ src, width }) => `${src} ${width}w`).join(", ");
    const sizes = brief
      ? "(max-width: 620px) 46vw, (max-width: 1400px) 30vw, 415px"
      : "(max-width: 620px) 46vw, (max-width: 1040px) 30vw, (max-width: 1400px) 23vw, 310px";
    const responsive = srcset ? ` srcset="${escape(srcset)}" sizes="${sizes}"` : "";
    const image = dish.image ? `<div class="dish-photo">
      <img src="${escape(src)}"${responsive} alt="" width="800" height="600" loading="lazy" decoding="async">
    </div>` : "";
    const description = dish.desc && !brief ? `<p class="dish-desc">${escape(dish.desc)}</p>` : "";
    const volume = dish.weight && dish.weight !== "—"
      ? `<span class="dish-volume">${escape(dish.weight)}</span>` : "";
    const label = `${dish.title}, ${dish.price}`;
    return `<a class="dish-card" href="${escape(dishUrl(slug, context))}" aria-label="${escape(label)}">
      ${image}
      <div class="dish-body">
        <h3>${escape(dish.title)}</h3>
        ${description}
        <div class="dish-bottom"><span class="dish-price">${escape(dish.price)}</span>${volume}</div>
      </div>
    </a>`;
  }

  function updatePageLinks() {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!/^(?:index|menu|dish|gallery|contacts|booking)\.html(?:[?#]|$)/.test(href)) return;
      const url = new URL(href, window.location.href);
      if (!link.hasAttribute("data-fixed-branch")) url.searchParams.set("branch", activeBranch);
      url.searchParams.set("v", releaseVersion);
      link.setAttribute("href", `${url.pathname.split("/").at(-1)}${url.search}${url.hash}`);
    });
  }

  function renderBranch() {
    const branch = branchData[activeBranch];
    document.documentElement.dataset.branch = activeBranch;
    branchPickers.forEach((picker) => { picker.value = activeBranch; });
    setText("[data-branch-name]", branch.displayName);
    setText("[data-branch-address]", branch.address);
    setText("[data-branch-hours]", branch.hoursText);
    setText("[data-branch-phone-text]", branch.phoneText);
    setLink("[data-branch-phone]", branch.phoneHref);
    setLink("[data-branch-whatsapp]", branch.whatsappHref);
    setLink("[data-branch-instagram]", branch.instagramUrl);
    setLink("[data-branch-route]", branch.mapsUrl);
    document.querySelectorAll("[data-branch-ready]").forEach((element) => { element.hidden = false; });
    const bookingFallback = document.querySelector("[data-booking-fallback]");
    if (bookingFallback) bookingFallback.hidden = true;
  }

  function renderFeatured() {
    const root = document.querySelector("[data-featured]");
    if (!root) return;
    const dishes = new Map(visibleDishes());
    root.innerHTML = ["kapuchino", "zavtrak-mani", "vafli-nutella-morozhenoe"]
      .filter((slug) => dishes.has(slug))
      .map((slug) => dishCard(slug, dishes.get(slug), {}, true)).join("");
  }

  function renderDish() {
    const root = document.querySelector("[data-dish-page]");
    if (!root) return;

    const slug = params.get("item") || "anglijskij-zavtrak";
    const current = Object.hasOwn(data, slug) ? data[slug] : null;
    const allowed = current && (!current.branches || current.branches.includes(activeBranch));
    const find = (selector) => root.querySelector(selector);
    const content = find("[data-dish-content]");
    const unavailable = find("[data-dish-unavailable]");
    const related = find("[data-related-section]");
    const switchLink = find("[data-available-branch]");
    const backParams = new URLSearchParams({ branch: activeBranch });
    if (params.get("q")) backParams.set("q", params.get("q"));
    if (params.get("drink")) backParams.set("drink", params.get("drink"));
    const section = params.get("section");
    const hash = section && /^cat-[a-z-]+$/.test(section) ? `#${section}` : "";
    const back = `menu.html?${backParams}${hash}`;
    root.querySelectorAll("[data-back-to-menu]").forEach((link) => { link.href = back; });

    content.hidden = !allowed;
    unavailable.hidden = Boolean(allowed);
    related.hidden = true;
    switchLink.hidden = true;
    if (!allowed) {
      find("[data-unavailable-reason]").textContent = current
        ? `Этой позиции нет в меню кофейни «${branchData[activeBranch].displayName}».`
        : "Откройте меню, чтобы выбрать другую позицию.";
      const availableBranch = current?.branches?.find(validBranch);
      if (availableBranch) {
        const alternate = new URLSearchParams(params);
        alternate.set("item", slug);
        alternate.set("branch", availableBranch);
        switchLink.href = `dish.html?${alternate}`;
        switchLink.textContent = `Открыть в меню «${branchData[availableBranch].displayName}»`;
        switchLink.hidden = false;
      }
      document.title = "Позиция недоступна — monami";
      return;
    }

    find("[data-dish-category]").textContent = current.category;
    find("[data-dish-title]").textContent = current.title;
    find("[data-dish-desc]").textContent = current.desc;
    find("[data-dish-price]").textContent = current.price;
    find("[data-dish-weight]").textContent = current.weight;
    find("[data-dish-weight]").hidden = !current.weight || current.weight === "—";
    const photo = find("[data-dish-photo]");
    const image = find("[data-dish-image]");
    photo.hidden = !current.image;
    if (current.image) image.src = current.image;
    else image.removeAttribute("src");
    image.alt = current.imageAlt || current.title;
    const allergens = current.allergens || [];
    const allergenList = find("[data-dish-allergens]");
    allergenList.innerHTML = allergens.map((item) => `<span>${escape(item)}</span>`).join("");
    allergenList.hidden = allergens.length === 0;
    document.title = `${current.title} — monami`;

    const alternatives = visibleDishes().filter(([id, dish]) => id !== slug && dish.category === current.category).slice(0, 3);
    find("[data-related]").innerHTML = alternatives.map(([id, dish]) => dishCard(id, dish, {}, true)).join("");
    related.hidden = alternatives.length === 0;
  }

  function renderLocations() {
    const root = document.querySelector("[data-location-grid]");
    if (!root) return;
    root.innerHTML = Object.entries(branchData).map(([id, branch]) => `
      <article class="location-card" data-location-branch="${id}">
        <p class="eyebrow"><span class="status-dot"></span> ${escape(branch.hoursText)}</p>
        <h2>${escape(branch.displayName)}</h2>
        <address>${escape(branch.address)}</address>
        <a class="location-phone" href="${escape(branch.phoneHref)}">${escape(branch.phoneText)}</a>
        <div class="actions">
          <a class="button button-primary" href="${escape(branch.mapsUrl)}" target="_blank" rel="noopener noreferrer">Построить маршрут</a>
          <a class="button button-outline" href="menu.html?branch=${id}" data-fixed-branch>Меню кофейни</a>
        </div>
        <div class="location-socials">
          <a class="text-link" href="${escape(branch.whatsappHref)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="text-link" href="${escape(branch.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
        <details class="map-disclosure" data-map-url="${escape(branch.mapsEmbed)}">
          <summary>Карта</summary>
          <iframe title="Карта, ${escape(branch.displayName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </details>
      </article>`).join("");
    root.querySelectorAll("[data-map-url]").forEach((details) => {
      details.addEventListener("toggle", () => {
        const frame = details.querySelector("iframe");
        if (details.open && !frame.hasAttribute("src")) {
          frame.src = details.dataset.mapUrl;
        }
      });
    });
  }

  function updateLocationSelection() {
    document.querySelectorAll("[data-location-branch]").forEach((card) => {
      card.classList.toggle("selected-location", card.dataset.locationBranch === activeBranch);
    });
  }

  function setBranch(next, updateUrl = true) {
    if (!validBranch(next)) return;
    activeBranch = next;
    savePreference(branchKey, next);
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("branch", next);
      window.history.replaceState(null, "", url);
    }
    renderBranch();
    renderFeatured();
    renderDish();
    updateLocationSelection();
    updatePageLinks();
    window.dispatchEvent(new CustomEvent("monami:branch-changed"));
  }

  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (!themeButton) return;
    themeButton.title = dark ? "Включить светлую тему" : "Включить тёмную тему";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.querySelector("[data-theme-icon]").textContent = dark ? "☀" : "☾";
  }

  function renderGallery() {
    const gallery = document.querySelector("[data-gallery]");
    if (!gallery) return;
    const cafePhotos = {
      znamenskoe: [
        { image: "assets/gallery/zn-chaj.jpg", title: "Чай за столом", post: "reel/DZaFfStIaCZ/" },
        { image: "assets/gallery/zn-tort.jpg", title: "Торт в десертной витрине", post: "reel/DgP02pDI9RX/" },
        { image: "assets/gallery/zn-sloyki.jpg", title: "Слойки с клубникой и малиной", post: "p/DcBAaX-iM9Z/?img_index=2" },
      ],
      naur: [
        { image: "assets/gallery/naur-terrasa.jpg", title: "Летняя терраса", post: "reel/Daaz-PIsBUk/" },
        { image: "assets/gallery/naur-siskal.jpg", title: "Сискал т1о-берам на террасе", post: "p/DfrW0hTOmhR/" },
        { image: "assets/gallery/naur-lepeshki.jpg", title: "Ч1епалг", post: "p/Db_URC9DK5q/" },
      ],
    };
    const dialog = document.querySelector("[data-gallery-dialog]");
    const image = dialog.querySelector("[data-gallery-image]");
    const caption = dialog.querySelector("[data-gallery-caption]");
    const photoLink = dialog.querySelector("[data-gallery-link]");
    let index = 0;

    function showPhoto(next) {
      const photos = cafePhotos[activeBranch];
      index = (next + photos.length) % photos.length;
      const photo = photos[index];
      image.src = photo.image;
      image.alt = photo.title;
      caption.textContent = photo.title;
      photoLink.href = `${branchData[activeBranch].instagramUrl}${photo.post}`;
    }

    gallery.addEventListener("click", (event) => {
      const tile = event.target.closest("[data-photo-index]");
      if (!tile) return;
      showPhoto(Number(tile.dataset.photoIndex));
      if (typeof dialog.showModal === "function") dialog.showModal();
      else window.location.assign(image.src);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("[data-gallery-close]")) dialog.close();
      const step = event.target.closest("[data-gallery-step]");
      if (step) showPhoto(index + Number(step.dataset.galleryStep));
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showPhoto(index + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });

    window.addEventListener("monami:branch-changed", () => {
      if (dialog.open) dialog.close();
      gallery.innerHTML = cafePhotos[activeBranch].map((photo, i) => `<button class="gallery-tile" type="button" data-photo-index="${i}" aria-label="Увеличить фото: ${escape(photo.title)}">
          <img src="${escape(photo.image)}" alt="" width="800" height="600" loading="lazy" decoding="async">
          <span>${escape(photo.title)}</span>
        </button>`).join("");
    });
  }

  applyTheme(readPreference("monami-theme") || "light");
  themeButton?.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    savePreference("monami-theme", theme);
  });
  branchPickers.forEach((picker) => picker.addEventListener("change", () => setBranch(picker.value)));
  renderLocations();
  renderGallery();
  if (!menuBranchChoice || validBranch(requestedBranch)) {
    setBranch(activeBranch, false);
    if (menuBranchChoice) {
      menuBranchChoice.hidden = true;
      document.querySelector("[data-menu-content]").hidden = false;
    }
  }
  return { escape, dishCard, visibleDishes };
})();
