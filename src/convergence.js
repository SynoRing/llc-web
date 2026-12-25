/* Three rings of light, drawn in the same dots as the hand in the hero. A ring
   alone stays dark; dots grow where rings overlap, and close up where all three
   do. style.css moves the rings together (--spread), and a slow swell runs
   through the dots from each word towards the middle. */
export const figure = document.querySelector(".convergence");
const canvas = figure.querySelector("canvas");
const context = canvas.getContext("2d");
const css = getComputedStyle(figure);
const lights = ["--speech", "--gesture", "--context"].map((name) =>
  css.getPropertyValue(name).trim().match(/[\da-f]{2}/gi).map((part) => parseInt(part, 16)),
);
const directions = [-90, 150, 30].map((degrees) => (degrees * Math.PI) / 180);
const smooth = (from, to, value) => {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

let width = 0;
let height = 0;
let drawn = null;
let frame = 0;
let playing = false;
let time = 0;
let last = 0;

function draw(spread) {
  const x = width / 2;
  const y = height * 0.527;
  const radius = width * 0.246;
  const reach = radius + width * 0.151;
  const step = Math.max(5, width * 0.0092);
  const rings = directions.map((angle) => [
    x + Math.cos(angle) * width * (0.151 + 0.11 * spread),
    y + Math.sin(angle) * width * (0.151 + 0.05 * spread),
  ]);
  // Each swell starts at the far side of its ring, where the word stands.
  const sources = directions.map((angle, i) => [
    rings[i][0] + Math.cos(angle) * radius,
    rings[i][1] + Math.sin(angle) * radius,
  ]);
  const wave = (Math.PI * 2) / (radius * 0.8);
  context.clearRect(0, 0, width, height);

  for (let row = 0, top = step / 2; top < height; top += step * 0.866, row++) {
    for (let left = ((row % 2) * step) / 2; left < width; left += step) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;
      let swell = 0;
      for (let i = 0; i < 3; i++) {
        const inside = smooth(0, step * 0.8, radius - Math.hypot(left - rings[i][0], top - rings[i][1]));
        if (!inside) continue;
        count += inside;
        swell += inside * Math.sin(Math.hypot(left - sources[i][0], top - sources[i][1]) * wave - time * 1.3 - i * 2.1);
        red += lights[i][0] * inside;
        green += lights[i][1] * inside;
        blue += lights[i][2] * inside;
      }
      if (count < 0.05) continue;
      const near = Math.max(0, 1 - Math.hypot(left - x, top - y) / reach) ** 1.5;
      const white = smooth(2.2, 3, count);
      // Two lights stay a little under full strength; the middle is the brightest
      // place, a soft white that falls off towards its edge.
      const full = (255 - 34 * smooth(1, 2, count)) / Math.max(red, green, blue, 1);
      const glow = 0.5 + 0.5 * near;
      const tone = (value, core) => value * full + (core * glow - value * full) * white;
      const lift = 1 + (swell / count) * (0.34 - 0.24 * white);
      const size = step * (0.07 + 0.6 * near * (0.45 + 0.275 * (count - 1))) * lift;
      context.fillStyle = `rgb(${tone(red, 234)} ${tone(green, 235)} ${tone(blue, 240)} / ${Math.min(1, (0.3 + 1.1 * near * (0.5 + count / 4)) * lift)})`;
      context.beginPath();
      context.arc(left, top, size, 0, Math.PI * 2);
      context.fill();
    }
  }

  context.lineWidth = 1.1;
  rings.forEach(([left, top], i) => {
    const colour = lights[i].join(" ");
    const line = context.createRadialGradient(x, y, radius * 0.38, x, y, reach);
    line.addColorStop(0, "rgb(255 255 255 / 0.95)");
    line.addColorStop(0.3, `rgb(${colour} / 0.95)`);
    line.addColorStop(1, `rgb(${colour} / 0.28)`);
    context.strokeStyle = line;
    context.beginPath();
    context.arc(left, top, radius, 0, Math.PI * 2);
    context.stroke();
  });
}
function update(now) {
  frame = 0;
  if (playing) {
    time += Math.min(0.1, (now - last) / 1000);
    last = now;
    schedule();
  }
  const spread = Number(css.getPropertyValue("--spread")) || 0;
  if ((spread === drawn && !playing) || !width) return;
  drawn = spread;
  draw(spread);
}
const schedule = () => {
  frame ||= requestAnimationFrame(update);
};

export function setLightPlaying(value) {
  playing = value;
  last = performance.now();
  schedule();
}

new ResizeObserver(() => {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const density = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  context.setTransform(density, 0, 0, density, 0, 0);
  drawn = null;
  schedule();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) addEventListener("scroll", schedule, { passive: true });
  else removeEventListener("scroll", schedule);
  schedule();
}).observe(figure);
