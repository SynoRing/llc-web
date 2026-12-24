const frame = document.querySelector("iframe");
const choices = [...document.querySelectorAll('input[name="face"]')];
const requested = new URL(location.href).searchParams.get("font");
const initial = choices.find((radio) => radio.value === requested) ?? choices[0];
initial.checked = true;

const sheetUrl = new URL("./fonts.css", location.href).href;
const candidatesUrl = document.querySelector("#candidates").href;
let activeDocument;

// Headline tracking per face. The site itself is tuned for Figtree.
const tracking = {
  manrope: -0.045,
  geist: -0.045,
  "instrument-sans": -0.036,
  "hanken-grotesk": -0.04,
  "host-grotesk": -0.04,
  "funnel-display": -0.032,
  "schibsted-grotesk": -0.038,
  "albert-sans": -0.038,
  "red-hat-display": -0.034,
  commissioner: -0.036,
  "source-sans-3": -0.03,
};

function tune(value) {
  const t = tracking[value];
  // Every face is brought to the same x-height, so only the design differs.
  return `
    :root { font-size-adjust: 0.5; }
    ${value === "manrope" ? "h1, h2, h3 { word-spacing: 0.09em; }" : ""}
    :lang(en) h1 { letter-spacing: ${t}em; }
    :lang(en) h2 { letter-spacing: ${t * 0.86}em; }
    :lang(en) h3 { letter-spacing: ${t * 0.6}em; }`;
}

function applySelection() {
  const choice = choices.find((radio) => radio.checked);
  // External product pages can be opened from the embedded homepage.
  if (!activeDocument || activeDocument !== frame.contentDocument) return;
  const root = activeDocument.documentElement;
  const tuning = activeDocument.getElementById("face-tuning");
  tuning.textContent = choice.value === "figtree" ? "" : tune(choice.value);
  if (choice.value === "figtree") {
    root.style.removeProperty("--sans");
    return;
  }
  const family = choice.closest("label").style.getPropertyValue("--face");
  root.style.setProperty(
    "--sans",
    family + ', "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif',
  );
}

function preparePage() {
  const doc = frame.contentDocument;
  if (!doc || !doc.querySelector(".hero") || doc === activeDocument) return;
  activeDocument = doc;
  const tuning = doc.createElement("style");
  tuning.id = "face-tuning";
  const [sheet, candidates] = [sheetUrl, candidatesUrl].map((href) => {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    return link;
  });
  sheet.addEventListener("load", applySelection, { once: true });
  doc.head.append(sheet, candidates, tuning);
  const playback = doc.querySelector(".playback");
  if (playback && !playback.hidden && !playback.classList.contains("paused")) {
    playback.click();
  }
  for (const link of doc.links) {
    if (link.protocol === "https:" && link.origin !== location.origin) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  }
}
frame.addEventListener("load", preparePage);
if (frame.contentDocument?.readyState === "complete") preparePage();
for (const choice of choices) {
  choice.addEventListener("change", () => {
    const url = new URL(location.href);
    url.searchParams.set("font", choice.value);
    history.replaceState(null, "", url);
    applySelection();
  });
}
