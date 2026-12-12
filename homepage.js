// A projected trefoil. Draw transverse rings from back to front, once per theme.
function drawKnot(dark) {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { cos, sin, PI, hypot } = Math;

  function center(t) {
    const r = 2 + cos(3 * t);
    const x = r * cos(2 * t);
    const y = r * sin(2 * t);
    const z = -1.22 * sin(3 * t);
    const tilt = 0.65;
    const turn = -0.42;
    const v = y * cos(tilt) - z * sin(tilt);
    return [x * cos(turn) - v * sin(turn), x * sin(turn) + v * cos(turn),
      y * sin(tilt) + z * cos(tilt)];
  }

  const rings = [];
  const count = 410;
  for (let i = 0; i < count; i++) {
    const t = 2 * PI * i / count;
    const [x, y, z] = center(t);
    const [a, b, c] = center(t + .001);
    const length = hypot(a - x, b - y, c - z);
    // Projecting a circle normal to the tangent gives an ellipse.
    const radius = .62 + .14 * cos(3 * t + .8);
    const angle = Math.atan2(b - y, a - x) + PI / 2;
    const minor = radius * Math.abs(c - z) / length;
    rings.push({ x, y, z, angle, radius, minor });
  }

  const bounds = axis => [
    Math.min(...rings.map(r => r[axis] - r.radius)),
    Math.max(...rings.map(r => r[axis] + r.radius))
  ];
  const [left, right] = bounds("x");
  const [top, bottom] = bounds("y");
  const { width, height } = canvas;
  const scale = .96 * Math.min(width / (right - left), height / (bottom - top));
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-(left + right) / 2, -(top + bottom) / 2);
  ctx.lineWidth = 2.8 / scale;
  for (const ring of rings.sort((a, b) => a.z - b.z)) {
    const { x, y, z, angle, radius, minor } = ring;
    const hue = 232 + 7 * x + 4 * y;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, minor, angle, 0, 2 * PI);
    ctx.fillStyle = dark ? "rgba(21,31,62,.23)" : "rgba(242,246,255,.22)";
    ctx.fill();
    ctx.strokeStyle = `hsla(${hue}, 85%, ${dark ? 75 + z * 4 : 54 - z * 4}%, .88)`;
    ctx.stroke();
  }
  ctx.restore();
  document.querySelector(".intro").classList.add("illustrated");
}

const button = document.querySelector("#theme");
function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  button.setAttribute("aria-pressed", String(dark));
  drawKnot(dark);
}

const preference = window.matchMedia("(prefers-color-scheme: dark)");
let saved;
try { saved = localStorage.getItem("homepage-theme"); } catch { /* Storage can be disabled. */ }
setTheme(saved ? saved === "dark" : preference.matches);
button.hidden = false;
button.addEventListener("click", () => {
  const dark = !document.documentElement.classList.contains("dark");
  setTheme(dark);
  saved = dark ? "dark" : "light";
  try { localStorage.setItem("homepage-theme", saved); } catch { /* Keep the in-page choice. */ }
});
preference.addEventListener("change", event => {
  if (!saved) setTheme(event.matches);
});
