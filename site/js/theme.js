// Runs before the first paint, so the page never flashes in the wrong colours. Dark is the default.
try { if (localStorage.getItem("la-theme") === "light") document.documentElement.dataset.theme = "light"; } catch {}
