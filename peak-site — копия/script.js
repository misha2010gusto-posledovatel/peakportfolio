/* Peak — сайт и форма заявки */

/* 1. Ссылка на Яндекс Форму.
   Создайте форму на https://forms.yandex.ru, нажмите «Опубликовать»,
   выберите встраивание на страницу и скопируйте адрес из iframe (src).
   Вставьте его сюда в кавычки. Пока строка пустая, на месте формы
   показываются контакты. */
const YANDEX_FORM_URL = "https://forms.yandex.ru/u/6b2aae2fba5f02b32bc5f4d8?iframe=1";

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollBehavior = reduceMotion ? "auto" : "smooth";

  /* Тема */
  const root = document.documentElement;
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const syncTheme = function (theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#121110" : "#faf9f6");
  };

  if (themeToggle) {
    syncTheme(root.getAttribute("data-theme") || "light");
    themeToggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      syncTheme(next);
      try {
        localStorage.setItem("peak-theme", next);
      } catch (error) {
        /* без сохранения тема всё равно переключается */
      }
    });
  }

  /* Год в подвале */
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = year;
  });

  /* Мобильное меню */
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuToggle && mobileMenu) {
    const setMenu = function (open) {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "Закрыть" : "Меню";
      mobileMenu.hidden = !open;
    };

    menuToggle.addEventListener("click", function () {
      setMenu(mobileMenu.hidden);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    const desktop = window.matchMedia("(min-width: 900px)");
    desktop.addEventListener("change", function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* Форма заявки */
  const iframe = document.getElementById("yandex-form");
  const fallback = document.getElementById("form-fallback");
  const formCard = document.getElementById("form");
  const selectedService = document.getElementById("selected-service");
  const formUrl = YANDEX_FORM_URL.trim();

  if (iframe && formUrl) {
    iframe.src = formUrl;
    iframe.hidden = false;
    if (fallback) fallback.hidden = true;
  }

  document.querySelectorAll("[data-service]").forEach(function (button) {
    button.addEventListener("click", function () {
      const service = button.getAttribute("data-service") || "";
      const label = button.getAttribute("data-service-label") || "";

      if (selectedService && label) {
        selectedService.textContent = "Выбрана: " + label;
      }

      if (iframe && formUrl) {
        try {
          const url = new URL(formUrl);
          url.searchParams.set("service", service);
          iframe.src = url.toString();
        } catch (error) {
          /* Если ссылка написана неверно, форма остаётся прежней. */
        }
      }

      if (formCard) {
        formCard.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      }
    });
  });
})();
