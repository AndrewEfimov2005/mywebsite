(function () {
  // ---------- smooth scroll ----------
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-scroll]");
    if (!btn) return;
    const sel = btn.getAttribute("data-scroll");
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  });

  // ---------- burger ----------
  const burger = document.querySelector("[data-burger]");
  const nav = document.querySelector("[data-nav]");
  if (burger && nav) {
    burger.addEventListener("click", () => nav.classList.toggle("is-open"));
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") nav.classList.remove("is-open");
    });
  }

  // ---------- modal helpers ----------
  const modals = document.querySelectorAll("[data-modal]");
  function closeAll() {
    modals.forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  }

  function openModal(name) {
    const modal = document.querySelector(`[data-modal="${name}"]`);
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-modal-open]");
    if (openBtn) {
      const name = openBtn.getAttribute("data-modal-open");

      // ВАЖНО: kitchen заполняем перед открытием
      if (name === "kitchen") {
        fillKitchenModalFromButton(openBtn);
        openModal("kitchen");
        return;
      }

      openModal(name);
      return;
    }

    if (e.target.closest("[data-modal-close]")) closeAll();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  // ---------- slider ----------
  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const track = slider.querySelector("[data-slider-track]");
    const slides = Array.from(track.children);
    const prev = slider.querySelector("[data-slider-prev]");
    const next = slider.querySelector("[data-slider-next]");
    const dotsWrap = slider.querySelector("[data-slider-dots]");

    let idx = 0;
    let timer = null;

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      slides.forEach((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dotbtn" + (i === idx ? " is-active" : "");
        b.addEventListener("click", () => go(i));
        dotsWrap.appendChild(b);
      });
    }

    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      renderDots();
      restart();
    }

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => go(idx + 1), 6000);
    }

    if (prev) prev.addEventListener("click", () => go(idx - 1));
    if (next) next.addEventListener("click", () => go(idx + 1));

    renderDots();
    restart();
  }

  // ---------- Kitchen modal (details + image paging) ----------
  const kitchenModal = document.querySelector('.modal[data-modal="kitchen"]');
  const kTitle = kitchenModal?.querySelector("[data-k-title]");
  const kPrice = kitchenModal?.querySelector("[data-k-price]");
  const kDesc = kitchenModal?.querySelector("[data-k-desc]");
  const kChips = kitchenModal?.querySelector("[data-k-chips]");
  const kImg = kitchenModal?.querySelector("[data-k-img]");

  let currentKitchenTitle = "";
  let images = [];
  let imgIndex = 0;

  function splitImages(str) {
    return String(str || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function renderChips(catsStr) {
    if (!kChips) return;
    kChips.innerHTML = "";
    const parts = String(catsStr || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    parts.forEach((p) => {
      const span = document.createElement("span");
      span.className = "kchip";
      span.textContent = p;
      kChips.appendChild(span);
    });
  }

  function updateKitchenImage() {
    if (!kImg) return;
    if (!images.length) {
      kImg.removeAttribute("src");
      kImg.alt = currentKitchenTitle || "";
      return;
    }
    kImg.src = images[imgIndex];
    kImg.alt = currentKitchenTitle || "";
  }

  function ensureKitchenNavButtons() {
    if (!kitchenModal) return;

    const media = kitchenModal.querySelector(".kmodal__media");
    if (!media) return;

    let prevBtn = kitchenModal.querySelector("[data-k-img-prev]");
    let nextBtn = kitchenModal.querySelector("[data-k-img-next]");

    if (!prevBtn) {
      prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "iconbtn kimgnav kimgnav--prev";
      prevBtn.setAttribute("data-k-img-prev", "");
      prevBtn.textContent = "‹";
      media.appendChild(prevBtn);
    }

    if (!nextBtn) {
      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "iconbtn kimgnav kimgnav--next";
      nextBtn.setAttribute("data-k-img-next", "");
      nextBtn.textContent = "›";
      media.appendChild(nextBtn);
    }

    // показываем кнопки только если фото > 1
    const show = images.length > 1;
    prevBtn.style.display = show ? "" : "none";
    nextBtn.style.display = show ? "" : "none";
  }

  function fillKitchenModalFromButton(btn) {
    if (!kitchenModal) return;

    // поддержим оба набора атрибутов (на всякий случай)
    const title = btn.getAttribute("data-k-title") || btn.getAttribute("data-kitchen-title") || "Кухня";
    const price = btn.getAttribute("data-k-price") || btn.getAttribute("data-kitchen-price") || "";
    const desc = btn.getAttribute("data-k-desc") || btn.getAttribute("data-kitchen-desc") || "";
    const cats = btn.getAttribute("data-k-cats") || "";
    const imgsRaw = btn.getAttribute("data-k-images") || btn.getAttribute("data-kitchen-images") || btn.getAttribute("data-kitchen-img") || "";

    currentKitchenTitle = title;
    images = splitImages(imgsRaw);
    imgIndex = 0;

    if (kTitle) kTitle.textContent = title;
    if (kPrice) kPrice.textContent = price;
    if (kDesc) kDesc.textContent = desc ? desc : "Описание пока не добавлено.";

    renderChips(cats);
    updateKitchenImage();
    ensureKitchenNavButtons();
  }

  document.addEventListener("click", (e) => {
    const prevBtn = e.target.closest("[data-k-img-prev]");
    const nextBtn = e.target.closest("[data-k-img-next]");
    if (!prevBtn && !nextBtn) return;

    if (!images.length) return;

    if (prevBtn) imgIndex = (imgIndex - 1 + images.length) % images.length;
    if (nextBtn) imgIndex = (imgIndex + 1) % images.length;

    updateKitchenImage();
  });

  // Кнопка "Оставить заявку" внутри модалки кухни -> открыть callback и заполнить liked
  document.addEventListener("click", (e) => {
    const apply = e.target.closest("[data-k-apply]");
    if (!apply) return;

    // закрываем кухню
    closeAll();

    // открываем callback
    openModal("callback");

    const callbackModal = document.querySelector('.modal[data-modal="callback"]');
    const likedInput = callbackModal?.querySelector('input[name="liked"]');
    if (likedInput) likedInput.value = currentKitchenTitle || "";
  });

  // ---------- Tabs on main (hide/show cards) ----------
  const tabsRoot = document.querySelector("[data-tabs]");
  const projectsGrid = document.getElementById("projectsGrid");

    function applyTab(key) {
      if (!projectsGrid) return;

      const cards = Array.from(projectsGrid.querySelectorAll("[data-kitchen-card]"));

      // Всегда сначала скрываем все
      cards.forEach(c => (c.hidden = true));

      // "Все" — показываем первые 3 по порядку (у тебя порядок уже от новых к старым)
      if (key === "__all__") {
        cards.slice(0, 3).forEach(c => (c.hidden = false));
        return;
      }

      // Иначе key = название категории, показываем первые 3 кухни, где эта категория есть
      let shown = 0;
      const need = String(key || "").trim();

      for (const c of cards) {
        if (shown >= 3) break;

        const catsRaw = (c.getAttribute("data-kitchen-cats") || "").trim();
        const cats = catsRaw ? catsRaw.split("|").map(x => x.trim()) : [];

        if (cats.includes(need)) {
          c.hidden = false;
          shown += 1;
        }
      }
    }

  if (tabsRoot) {

    // Инициализация при загрузке
    const activeBtn =
      tabsRoot.querySelector(".tab.is-active") ||
      tabsRoot.querySelector(".tab");

    if (activeBtn) {
      const key = activeBtn.dataset.tab || "__all__";
      applyTab(key);
    }

    // Клики по табам
    tabsRoot.addEventListener("click", function (e) {
      const btn = e.target.closest(".tab");
      if (!btn) return;

      // меняем активный класс
      tabsRoot.querySelectorAll(".tab").forEach(b =>
        b.classList.remove("is-active")
      );
      btn.classList.add("is-active");

      const key = btn.dataset.tab || "__all__";
      applyTab(key);
    });
  }



  // ---------- Lead form submit (AJAX) ----------
  const form = document.getElementById("leadForm");
  if (form) {
    const okEl = form.querySelector("[data-form-ok]");
    const errEl = form.querySelector("[data-form-err]");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (okEl) okEl.hidden = true;
      if (errEl) {
        errEl.hidden = true;
        errEl.textContent = "";
      }

      const url = form.getAttribute("action");
      const fd = new FormData(form);

      try {
        const res = await fetch(url, {
          method: "POST",
          body: fd,
          headers: { "X-Requested-With": "XMLHttpRequest" },
        });

        const data = await res.json();

        if (!res.ok || !data.ok) {
          const msg = (data && data.error) ? data.error : "Ошибка отправки";
          if (errEl) {
            errEl.textContent = msg;
            errEl.hidden = false;
          }
          return;
        }

        if (okEl) okEl.hidden = false;
        form.reset();
      } catch (err) {
        if (errEl) {
          errEl.textContent = "Сеть/сервер недоступен";
          errEl.hidden = false;
        }
      }
    });
  }
})();
