// The sources page in the language and colours picked on the map. Without this script it stays Dutch and dark.
let lang = "nl"; try { lang = localStorage.getItem("la-lang"); } catch {}
if (lang === "en" || lang === "fr") { document.documentElement.lang = lang; for (const n of document.querySelectorAll(`[data-${lang}]`)) n.textContent = n.dataset[lang]; }
document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.documentElement).getPropertyValue("--void").trim();
