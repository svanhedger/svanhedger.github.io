import { load as yamlLoad } from "js-yaml";
import markdownIt from "markdown-it";

const md = markdownIt({ html: false, linkify: false, typographer: true });
const PDF_BASE = "/pubs/";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// APA 7 author list. opts.lab marks HAP Lab students with *; co-first authors get +.
function authors(p, opts = {}) {
  let a = p.authors.slice();
  if (a.length > 20 && !a.includes("…")) a = [...a.slice(0, 19), "…", a[a.length - 1]];
  const mark = (x) => {
    let s = esc(x);
    if (x.startsWith("Van Hedger, S.C.")) s = `<strong class="me">${s}</strong>`;
    if (opts.lab && (p.students || []).includes(x)) s += "*";
    if ((p.co_first || []).includes(x)) s += "+";
    return s;
  };
  const i = a.indexOf("…");
  if (i >= 0) return a.slice(0, i).map(mark).join(", ") + " … " + a.slice(i + 1).map(mark).join(", ");
  const m = a.map(mark);
  if (m.length === 1) return m[0];
  if (m.length === 2) return `${m[0]}, &amp; ${m[1]}`;
  return m.slice(0, -1).join(", ") + ", &amp; " + m[m.length - 1];
}

function reference(p, opts = {}) {
  let s = `${authors(p, opts)} (${p.year}). ${esc(p.title)}${/[?!]$/.test(p.title) ? "" : "."} `;
  if (p.type === "chapter" || p.type === "entry") {
    s += md.renderInline(p.source);
  } else {
    let src = `<em>${esc(p.journal)}`;
    if (p.volume) src += `, ${esc(p.volume)}</em>` + (p.issue ? `(${esc(p.issue)})` : "");
    else src += "</em>";
    if (p.pages) src += `, ${esc(p.pages).replace("-", "–")}`;
    if (p.article) src += `, ${esc(p.article)}`;
    s += src + ".";
    if (p.status) s += ` ${esc(p.status)}.`;
  }
  if (p.doi) s += ` <a href="https://doi.org/${esc(p.doi)}">https://doi.org/${esc(p.doi)}</a>`;
  if (p.pdf) s += ` <a class="pdf" href="${PDF_BASE}${esc(p.pdf)}" aria-label="PDF of ${esc(p.title)}">PDF</a>`;
  return s;
}

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml", (c) => yamlLoad(c));
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "pubs": "pubs", "cv": "cv", "img": "img", "favicon.ico": "favicon.ico" });

  eleventyConfig.addFilter("md", (s) => md.render(s || ""));
  eleventyConfig.addFilter("mdi", (s) => md.renderInline(s || ""));
  eleventyConfig.addFilter("ref", (p, lab) => reference(p, { lab }));
  eleventyConfig.addFilter("monthYear", (d) => { const [y, m] = String(d).split("-"); return `${MONTHS[+m - 1]} ${y}`; });
  eleventyConfig.addFilter("pubById", (pubs, id) => pubs.find((p) => p.id === id));
  eleventyConfig.addFilter("where", (arr, k, v) => arr.filter((x) => x[k] === v));
  eleventyConfig.addFilter("whereIn", (arr, k, vals) => arr.filter((x) => vals.includes(x[k])));
  eleventyConfig.addFilter("recentArticles", (arr, n) => arr.filter((p) => p.type === "article").slice(0, n));
  eleventyConfig.addFilter("labPubs", (arr) => arr.filter((p) => p.lab_site !== false && (p.lab_site || (p.year >= 2020 && ["article", "preprint"].includes(p.type)))));
  // [{year, items}] groups, newest year first, keeping file order within a year
  eleventyConfig.addFilter("byYear", (arr) => {
    const g = new Map();
    for (const p of arr) { if (!g.has(p.year)) g.set(p.year, []); g.get(p.year).push(p); }
    return [...g.entries()].sort((a, b) => b[0] - a[0]).map(([year, items]) => ({ year, items }));
  });
  eleventyConfig.addFilter("bySurname", (arr) => arr.slice().sort((a, b) => {
    const k = (n) => n.name.replace(/\(.*?\)/g, "").trim().split(/\s+/).pop().toLowerCase();
    return k(a).localeCompare(k(b));
  }));
  eleventyConfig.addFilter("first", (arr, n) => arr.slice(0, n));
  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));
  eleventyConfig.addShortcode("updated", () => new Date().toLocaleString("en-CA", { month: "long", year: "numeric" }));

  return { dir: { input: "src", includes: "_includes", output: "_site" }, templateFormats: ["njk"], htmlTemplateEngine: "njk" };
}
