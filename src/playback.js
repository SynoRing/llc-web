// Pausing freezes the local playhead. Leaving the section only suspends its clock.
// watch() puts another section under the same button.
export function bindPlayback(section, button, onActiveChange) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = !reduced.matches;
  const watched = [];

  function sync() {
    const label = enabled ? button.dataset.pause : button.dataset.play;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.classList.toggle("paused", !enabled);
    const text = button.querySelector("span");
    if (text) text.textContent = label;
    for (const update of watched) update();
  }
  function watch(target, onChange) {
    let visible = false;
    let active = false;
    const update = () => {
      const next = enabled && visible && !document.hidden;
      if (next === active) return;
      active = next;
      onChange(active);
    };
    watched.push(update);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(target);
  }
  function setEnabled(value) {
    enabled = value;
    sync();
  }
  button.hidden = false;
  button.addEventListener("click", () => setEnabled(!enabled));
  reduced.addEventListener("change", () => setEnabled(!reduced.matches));
  document.addEventListener("visibilitychange", sync);
  watch(section, onActiveChange);
  sync();
  return { pause: () => setEnabled(false), watch };
}
