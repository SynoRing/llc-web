import { papers } from "./src/papers.js";

const arrow =
  '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"/></svg>';
const views = ["viewEgo", "viewExo1", "viewExo2", "viewExo3"];
const tasks = ["exo2ego", "ego2exo", "extend", "interpolate", "text2ego", "joint"];

// src/paper-canvas.js fills the frame strips and switches between tasks.
function maskCanvas(copy) {
  const rows = views.map((view) => `<span>${copy[view]}</span><div class="frames"></div>`).join("");
  const buttons = tasks.map((task, index) =>
    `<button type="button" data-task="${task}" data-note="${copy[task + "Note"]}" aria-pressed="${index === 0}">${copy[task]}</button>`
  ).join("");
  return `<figure class="mask-canvas" data-task="${tasks[0]}">
    <div class="mask-tasks" role="group" aria-label="${copy.maskTasks}">${buttons}</div>
    <div class="mask-grid" aria-hidden="true">${rows}</div>
    <div class="mask-legend" aria-hidden="true"><span><i class="given"></i>${copy.maskGiven}</span><span><i class="made"></i>${copy.maskMade}</span></div>
    <figcaption aria-live="polite">${copy[tasks[0] + "Note"]}</figcaption>
  </figure>`;
}

function renderPaper(paper, copy, language) {
  const links = paper.links.filter(({ url }) => url).map(({ label, url }) =>
    `<a class="button solid" href="${url}">${copy[label]}${arrow}</a>`
  ).join("");
  return `<article class="paper" id="${paper.id}">
    <div class="paper-copy">
      <p class="paper-meta"><span>${paper.venue[language]}</span></p>
      <h3 lang="en">${paper.title}</h3>
      <p class="paper-summary">${paper.summary[language]}</p>
      <p class="paper-authors" lang="en">${paper.authors.map((name) => name.replaceAll(" ", "&nbsp;")).join(", ")}<span>${paper.affiliation}</span></p>
      ${links && `<div class="actions">${links}</div>`}
    </div>
    ${maskCanvas(copy)}
  </article>`;
}

function renderReport(report, copy, language) {
  const action = report.url
    ? `<a class="button solid" href="${report.url}">${copy.reportLink}${arrow}</a>`
    : `<span class="status">${copy.comingSoon}</span>`;
  return `<article class="report" id="${report.id}">
    <p class="paper-meta"><span>${copy.reportKind}</span></p>
    <div><h3 lang="en">${report.title}</h3><p>${report.summary[language]}</p></div>
    ${action}
  </article>`;
}

export function renderPapers(copy) {
  const language = copy.lang.slice(0, 2);
  return papers.map((entry) =>
    (entry.kind === "report" ? renderReport : renderPaper)(entry, copy, language)
  ).join("\n");
}
