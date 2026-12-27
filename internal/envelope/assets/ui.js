// Read the catalogs now, but leave the DOM untouched until the Studio
// has captured its pristine copy and registered its dynamic labels.
const pageUI = (() => {
  "use strict";
  const catalogs = JSON.parse(document.getElementById("tegami-i18n").textContent);
  const storedLanguage = () => {
    try {
      return localStorage.getItem("tegami-language");
    } catch (_) {
      return null;
    }
  };
  const browserLanguage = () => (navigator.languages || [navigator.language]).some((tag) => /^ja\b/i.test(tag || "")) ? "ja" : "en";
  const stored = storedLanguage();
  let language = Object.keys(catalogs).includes(stored) ? stored : browserLanguage();
  const template = (key) => (catalogs[language] || {})[key] || catalogs.en[key] || key;
  const t = (key, values) => template(key).replace(/\{(\w+)\}/g, (match, name) => (values && name in values ? String(values[name]) : match));
  // Fills element with a sentence whose values are wrapped in tag elements.
  const fill = (element, key, values, tag, className) => {
    element.replaceChildren(...template(key).split(/(\{\w+\})/).filter(Boolean).map((part) => {
      const name = /^\{(\w+)\}$/.exec(part);
      if (!name) return document.createTextNode(part);
      const value = document.createElement(tag);
      if (className) value.className = className;
      value.textContent = values[name[1]];
      return value;
    }));
  };

  const formatSize = (size) => {
    if (size < 1024) return size === 1 ? t("size.byte") : t("size.bytes", {n: size});
    const units = ["KiB", "MiB", "GiB"];
    let value = size / 1024;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit++;
    }
    return value.toFixed(1) + " " + units[unit];
  };

  const download = (content, name, type) => {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const setup = (...translators) => {
    const applyLanguage = (choice) => {
      language = choice;
      document.documentElement.lang = choice;
      for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.dataset.i18n, element.dataset.i18nValues ? JSON.parse(element.dataset.i18nValues) : null);
      for (const [attribute, name] of [["aria-label", "i18nAria"], ["title", "i18nTitle"], ["placeholder", "i18nPlaceholder"]]) {
        for (const element of document.querySelectorAll("[data-i18n-" + attribute.replace("aria-label", "aria") + "]")) element.setAttribute(attribute, t(element.dataset[name]));
      }
      for (const button of document.querySelectorAll("[data-language-choice]")) button.setAttribute("aria-checked", String(button.dataset.languageChoice === choice));
      languageMenus.label();
      for (const translate of translators) translate();
    };
    for (const button of document.querySelectorAll("[data-language-choice]")) {
      button.addEventListener("click", () => {
        applyLanguage(button.dataset.languageChoice);
        try {
          localStorage.setItem("tegami-language", button.dataset.languageChoice);
        } catch (_) {
          // Storage can be unavailable for local files; the choice lasts for this visit.
        }
      });
    }

    languageMenus.setup();
    applyLanguage(language);
  };
  return {t, fill, formatSize, download, setup};
})();
