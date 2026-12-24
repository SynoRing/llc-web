// Each task is a mask over the same four strips: which frames the model is given,
// and which it generates. Row 0 is the first-person view.
const frameCount = 12;
const masks = {
  exo2ego: (row) => (row === 0 ? "made" : "given"),
  ego2exo: (row) => (row === 0 ? "given" : "made"),
  extend: (row, frame) => (frame < 4 ? "given" : "made"),
  interpolate: (row, frame) => (frame < 2 || frame >= frameCount - 2 ? "given" : "made"),
  text2ego: (row) => (row === 0 ? "made" : "unused"),
  joint: () => "made",
};

for (const canvas of document.querySelectorAll(".mask-canvas")) {
  const buttons = [...canvas.querySelectorAll("[data-task]")];
  const caption = canvas.querySelector("figcaption");
  const strips = [...canvas.querySelectorAll(".frames")].map((strip) => {
    const cells = Array.from({ length: frameCount }, (_, frame) => {
      const cell = document.createElement("i");
      cell.style.setProperty("--frame", frame);
      return cell;
    });
    strip.append(...cells);
    return cells;
  });

  function show(task) {
    canvas.dataset.task = task;
    strips.forEach((cells, row) =>
      cells.forEach((cell, frame) => { cell.className = masks[task](row, frame); }),
    );
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      caption.textContent = button.dataset.note;
      show(button.dataset.task);
    });
  }
  show(canvas.dataset.task);
}
