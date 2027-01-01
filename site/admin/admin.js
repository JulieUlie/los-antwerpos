import { CAT, CATEGORIES } from "/js/categories.js";
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const KINDS = { closed: "Closed", reopened: "Open again", moved: "Moved", name: "Name", address: "Address", hours: "Opening hours", website: "Website" };
const LABEL = { name: "Name", cats: "Categories", lat: "Latitude", lng: "Longitude", address: "Address", hours: "Hours", website: "Website", status: "Status" };
const text = (k, v) => (k === "cats" ? v.map((c) => CAT[c]?.label || c).join(", ") : String(v ?? "")) || "(empty)";
const when = (t) => (t ? new Date(t).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Never");
const MAX = 200;
let data, byId, picked = new Set(), chosen = new Set(), poll;

async function call(path, body) {
  const r = await fetch(path, body === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") { show(false); throw new Error("You were logged out. Log in again."); }
  if (!r.ok) throw Object.assign(new Error(d.error || "The server did not answer"), { data: d });
  return d;
}
const say = (m) => ($("#message").textContent = m);
const show = (inside) => { $("#login").hidden = inside; $("#desk").hidden = !inside; $("#logout").hidden = !inside; if (!inside) { clearTimeout(poll); $("#password").focus(); } };

async function load() {
  data = await call("/api/admin/data"); byId = new Map(data.places.map((p) => [p.id, p]));
  picked = new Set([...picked].filter((x) => byId.has(x))); chosen = new Set([...chosen].filter((x) => data.suggestions.some((s) => s.id === x)));
  $("#tab-suggestions b").textContent = data.suggestions.length; $("#tab-places b").textContent = data.places.filter((p) => p.status !== "removed").length;
  const c = data.check;
  $("#check-state").textContent = c.left ? `Checking: ${c.left} to go${c.error ? `. ${c.error}, trying again shortly` : ""}` : c.error ? `The last check stopped: ${c.error}` : c.last ? `Last check: ${when(c.last)}` : "No check has run yet";
  $("#check").disabled = !!c.left; clearTimeout(poll); if (c.left) poll = setTimeout(() => load().catch((e) => say(e.message)), 4000);
  const kinds = {}; for (const s of data.suggestions) kinds[s.kind] = (kinds[s.kind] || 0) + 1;
  const old = $("#kind").value; $("#kind").replaceChildren(el("option", { value: "", textContent: `All (${data.suggestions.length})` }), ...Object.entries(kinds).map(([k, n]) => el("option", { value: k, textContent: `${KINDS[k]} (${n})` }))); $("#kind").value = kinds[old] ? old : "";
  drawSuggestions(); drawPlaces(); drawHistory();
}
const tick = (set, id, name, after) => { const i = el("input", { type: "checkbox", checked: set.has(id), ariaLabel: `Select ${name}` }); i.onchange = () => { i.checked ? set.add(id) : set.delete(id); after?.(); }; return i; };
const shownS = () => data.suggestions.filter((s) => !$("#kind").value || s.kind === $("#kind").value);
function drawSuggestions() {
  const list = shownS();
  $("#s-rows").replaceChildren(...list.slice(0, MAX).map((s) => { const p = byId.get(s.place_id), ks = Object.keys(s.change); return el("tr", {}, el("td", {}, tick(chosen, s.id, p.name)), el("td", {}, p.name, el("small", { textContent: text("cats", p.cats) })), el("td", { textContent: KINDS[s.kind] }), el("td", { textContent: ks.map((k) => text(k, p[k])).join(", ") }), el("td", {}, el("ins", { textContent: ks.map((k) => text(k, s.change[k])).join(", ") })), el("td", {}, s.reason + " ", el("a", { href: `https://www.openstreetmap.org/${s.osm}`, target: "_blank", rel: "noopener", textContent: "Source" }))); }));
  $("#s-more").textContent = !list.length ? "No suggestions are waiting." : list.length > MAX ? `The first ${MAX} of ${list.length} are listed. "Select all shown" takes all ${list.length}.` : ""; $("#s-all").checked = !!list.length && list.every((s) => chosen.has(s.id));
}
function shownP() {
  const q = $("#find").value.trim().toLowerCase(), c = $("#f-cat").value, s = $("#f-status").value, r = $("#f-result").value;
  return data.places.filter((p) => (s ? p.status === s : p.status !== "removed") && (!c || p.cats.includes(c)) && (!r || p.result === r) && (!q || `${p.name} ${p.address}`.toLowerCase().includes(q)));
}
const count = () => ($("#picked").textContent = picked.size ? `${picked.size} selected` : "Nothing selected");
function drawPlaces() {
  const list = shownP(); count();
  $("#p-rows").replaceChildren(...list.slice(0, MAX).map((p) => { const b = el("button", { type: "button", textContent: "Edit", ariaLabel: `Edit ${p.name}` }); b.onclick = () => edit(p); return el("tr", {}, el("td", {}, tick(picked, p.id, p.name, count)), el("td", { textContent: p.name }), el("td", { textContent: text("cats", p.cats) }), el("td", { textContent: p.address }), el("td", { textContent: p.status }), el("td", {}, { confirmed: "Confirmed", unverified: "Not verified", never: "Never checked" }[p.result], p.checked_at ? el("small", { textContent: when(p.checked_at) }) : null), el("td", {}, b)); }));
  $("#p-more").textContent = !list.length ? "No places match." : list.length > MAX ? `The first ${MAX} of ${list.length} are listed. "Select all shown" takes all ${list.length}.` : ""; $("#p-all").checked = !!list.length && list.every((p) => picked.has(p.id));
}
function drawHistory() {
  $("#h-rows").replaceChildren(...data.batches.map((b) => { let act = "Undone"; if (!b.undone_at) { act = el("button", { type: "button", textContent: "Undo", ariaLabel: `Undo ${b.label}` }); act.onclick = async () => { try { await call(`/api/admin/batches/${b.id}/undo`, {}); await load(); say(`"${b.label}" has been undone.`); } catch (e) { say(e.message); } }; } return el("tr", {}, el("td", { textContent: b.label }), el("td", { textContent: when(b.created_at) }), el("td", { textContent: b.count }), el("td", {}, act)); }));
}

// ---------- every change passes through the preview ----------
let pending;
async function preview(ops, label) {
  if (!ops.length) return say("Select something first.");
  try {
    const r = await call("/api/admin/preview", { ops }); pending = ops;
    const n = r.changes.length; $("#pv-sum").textContent = n ? `${n} ${n === 1 ? "place changes" : "places change"}. Nothing is saved yet.` : r.answered ? `${r.answered} ${r.answered === 1 ? "suggestion is" : "suggestions are"} refused. No place changes.` : "Nothing would change.";
    $("#pv-rows").replaceChildren(...r.changes.slice(0, MAX).map((c) => { const ks = Object.keys(LABEL).filter((k) => JSON.stringify(c.before?.[k]) !== JSON.stringify(c.after[k]) && (c.before || (c.after[k] !== "" && k !== "status"))); const col = (o, tag) => el("td", {}, ...ks.map((k) => el("div", {}, `${LABEL[k]}: `, el(tag, { textContent: text(k, o[k]) })))); return el("tr", {}, el("td", { textContent: (c.before || c.after).name }), c.before ? col(c.before, "del") : el("td", { textContent: "New place" }), col(c.after, "ins")); }));
    $("#pv-skip").hidden = !r.skipped.length; $("#pv-skip summary").textContent = `${r.skipped.length} left out`; $("#pv-skip ul").replaceChildren(...r.skipped.slice(0, MAX).map((s) => el("li", { textContent: `${s.name}: ${s.reason}` })));
    $("#pv-label").value = label; $("#pv-error").textContent = ""; $("#pv-apply").disabled = !n && !r.answered; $("#preview").showModal();
  } catch (e) { say(e.message); }
}
$("#pv-cancel").onclick = () => $("#preview").close();
$("#pv-apply").onclick = async () => { $("#pv-apply").disabled = true; try { const r = await call("/api/admin/apply", { ops: pending, label: $("#pv-label").value }); $("#preview").close(); picked.clear(); chosen.clear(); await load(); say(`Saved: ${r.changes.length} ${r.changes.length === 1 ? "place" : "places"} changed. You can undo this under Batches.`); } catch (e) { $("#pv-error").textContent = e.message; $("#pv-apply").disabled = false; } };

$("#approve").onclick = () => preview([...chosen].map((s) => ({ op: "approve", suggestion: s })), "Fact check: approved");
$("#reject").onclick = () => preview([...chosen].map((s) => ({ op: "reject", suggestion: s })), "Fact check: refused");
$("#kind").onchange = () => { chosen.clear(); drawSuggestions(); };
$("#s-all").onchange = (e) => { for (const s of shownS()) e.target.checked ? chosen.add(s.id) : chosen.delete(s.id); drawSuggestions(); };
$("#check").onclick = async () => { try { await call("/api/admin/check", { count: 30 }); await load(); } catch (e) { say(e.message); } };
for (const i of ["#find", "#f-cat", "#f-status", "#f-result"]) $(i).oninput = drawPlaces;
$("#p-all").onchange = (e) => { for (const p of shownP()) e.target.checked ? picked.add(p.id) : picked.delete(p.id); drawPlaces(); };
const each = (f, label) => preview([...picked].map((id) => f(byId.get(id))).filter(Boolean), label);
const cat = () => $("#b-cat").value, name = () => CAT[cat()].label;
$("#add-cat").onclick = () => each((p) => ({ op: "update", id: p.id, set: { cats: [...new Set([...p.cats, cat()])] } }), `Add to ${name()}`);
$("#drop-cat").onclick = () => each((p) => p.cats.includes(cat()) && { op: "update", id: p.id, set: { cats: p.cats.filter((c) => c !== cat()) } }, `Take off ${name()}`);
$("#set-cat").onclick = () => each((p) => ({ op: "update", id: p.id, set: { cats: [cat()] } }), `Move to ${name()}`);
$("#set-status").onclick = () => each((p) => ({ op: "update", id: p.id, set: { status: $("#b-status").value } }), `Set to ${$("#b-status").value}`);
$("#remove").onclick = () => each((p) => ({ op: "remove", id: p.id }), "Remove places");
$("#merge").onclick = () => { const ids = [...picked]; if (ids.length < 2) return say("Select at least two places to merge. The first one you selected stays."); preview([{ op: "merge", into: ids[0], ids }], `Merge into ${byId.get(ids[0]).name}`); };

let editing;
function edit(p) { editing = p; const f = $("#ed-form").elements; for (const k of ["name", "address", "hours", "website", "lat", "lng", "status"]) f[k].value = p[k]; for (const i of document.querySelectorAll("#ed-cats input")) i.checked = p.cats.includes(i.value); $("#edit").showModal(); }
$("#ed-cancel").onclick = () => $("#edit").close();
$("#ed-form").onsubmit = (e) => { e.preventDefault(); const f = e.target.elements, set = { cats: [...document.querySelectorAll("#ed-cats input:checked")].map((i) => i.value) }; for (const k of ["name", "address", "hours", "website", "lat", "lng", "status"]) set[k] = f[k].value; $("#edit").close(); preview([{ op: "update", id: editing.id, set }], `Edit ${editing.name}`); };

// ---------- import ----------
export function parseCsv(s) {
  const rows = [[""]]; let quoted = false; const sep = (s.split("\n")[0].match(/;/g) || []).length > (s.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  for (let i = 0; i < s.length; i++) { const c = s[i], r = rows.at(-1); if (quoted) { if (c === '"' && s[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else if (c === '"') quoted = false; else r[r.length - 1] += c; } else if (c === '"') quoted = true; else if (c === sep) r.push(""); else if (c === "\n") rows.push([""]); else if (c !== "\r") r[r.length - 1] += c; }
  const head = rows.shift().map((h) => h.trim().toLowerCase().replace(/^\uFEFF/, "")); return rows.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}
const catId = (v) => { const s = String(v || "").trim().toLowerCase(); return CATEGORIES.find((c) => c.id === s || c.label.toLowerCase() === s)?.id || (s ? s : $("#i-cat").value); };
function readFile(s) {
  if (!/^\s*[{[]/.test(s)) return parseCsv(s).map((r) => ({ name: r.name || r.title, cats: [catId(r.category)], lat: r.lat || r.latitude, lng: r.lng || r.lon || r.longitude, ...(r.address ? { address: r.address } : {}) }));
  const j = JSON.parse(s); if (!Array.isArray(j.features)) throw new Error("This JSON file has no places in it");
  return j.features.map((f) => { const p = f.properties || {}, l = p.location || p.Location || {}, a = l.address || l.Address || p.address; return { name: l.name || l["Business Name"] || p.name || p.Title || "", cats: [catId(p.category)], lat: f.geometry?.coordinates?.[1], lng: f.geometry?.coordinates?.[0], ...(a ? { address: a } : {}) }; });
}
$("#read").onclick = async () => { const f = $("#file").files[0]; if (!f) return say("Choose a file first."); try { await preview(readFile(await f.text()).map((set) => ({ op: "create", set })), `Import ${f.name}`.slice(0, 120)); } catch (e) { say(e instanceof SyntaxError ? "This file cannot be read as JSON." : e.message); } };

// ---------- tabs, login, start ----------
const tabs = [...document.querySelectorAll("[role=tab]")];
const openTab = (t) => { for (const x of tabs) { const s = x === t; x.setAttribute("aria-selected", s); x.tabIndex = s ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !s; } say(""); };
for (const t of tabs) { t.onclick = () => openTab(t); t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(tabs.indexOf(t) + d + tabs.length) % tabs.length]; openTab(n); n.focus(); } }; }
const opts = () => CATEGORIES.map((c) => el("option", { value: c.id, textContent: c.label }));
$("#f-cat").append(el("option", { value: "", textContent: "All" }), ...opts()); $("#b-cat").append(...opts()); $("#i-cat").append(...opts());
$("#ed-cats").append(...CATEGORIES.map((c) => el("label", {}, el("input", { type: "checkbox", value: c.id }), c.label)));
$("#login-form").onsubmit = async (e) => { e.preventDefault(); $("#login-error").textContent = ""; try { await call("/api/login", { password: $("#password").value }); $("#password").value = ""; show(true); await load(); } catch (x) { $("#login-error").textContent = x.message; } };
$("#logout").onclick = async () => { await call("/api/logout", {}); show(false); };
call("/api/me").then(async (r) => { show(r.admin); if (r.admin) await load(); }).catch((e) => { show(false); $("#login-error").textContent = e.message; });
