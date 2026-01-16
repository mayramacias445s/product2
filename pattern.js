const dotsCanvas = document.getElementById("dots");
const linesCanvas = document.getElementById("lines");

const dctx = dotsCanvas.getContext("2d");
const lctx = linesCanvas.getContext("2d");

const R = 14;
const GRID = 4;

/* ===============================
   CANVAS RESPONSIVO
================================ */
function resizeCanvas() {
  const rect = dotsCanvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  [dotsCanvas, linesCanvas].forEach(c => {
    c.style.width = rect.width + "px";
    c.style.height = rect.height + "px";
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  });

  createPoints(rect.width, rect.height);
  drawDots();
  drawLines();
}

window.points = [];
window.pattern = [];
let drawing = false;
let pos = null;

/* ===============================
   CREAR GRID 4x4 ANDROID
================================ */
function createPoints(w, h) {
  points.length = 0;

  const size = Math.min(w, h);
  const gap = size / (GRID + 1);
  const offsetX = w / 2 - ((GRID - 1) * gap) / 2;
  const offsetY = h / 2 - ((GRID - 1) * gap) / 2;

  let id = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      points.push({
        id: id++,
        x: offsetX + c * gap,
        y: offsetY + r * gap,
        active: false
      });
    }
  }
}

/* ===============================
   DIBUJAR PUNTOS
================================ */
function drawDots() {
  dctx.clearRect(0, 0, dotsCanvas.width, dotsCanvas.height);
  points.forEach(p => {
    dctx.fillStyle = p.active ? "#1abc9c" : "#999";
    dctx.beginPath();
    dctx.arc(p.x, p.y, R, 0, Math.PI * 2);
    dctx.fill();
  });
}

/* ===============================
   DIBUJAR LÍNEAS
================================ */
function drawLines() {
  lctx.clearRect(0, 0, linesCanvas.width, linesCanvas.height);
  if (!pattern.length) return;

  lctx.strokeStyle = "#1abc9c";
  lctx.lineWidth = 6;
  lctx.lineCap = "round";
  lctx.beginPath();

  pattern.forEach((id, i) => {
    const p = points[id];
    i === 0 ? lctx.moveTo(p.x, p.y) : lctx.lineTo(p.x, p.y);
  });

  if (drawing && pos) lctx.lineTo(pos.x, pos.y);
  lctx.stroke();
}

/* ===============================
   EVENTOS
================================ */
function getPos(e) {
  const r = linesCanvas.getBoundingClientRect();
  const p = e.touches ? e.touches[0] : e;
  return { x: p.clientX - r.left, y: p.clientY - r.top };
}

function detect(p) {
  points.forEach(pt => {
    if (pt.active) return;
    if (Math.hypot(p.x - pt.x, p.y - pt.y) <= R * 1.4) {
      pt.active = true;
      pattern.push(pt.id);
      drawDots();
      if (navigator.vibrate) navigator.vibrate(20);
    }
  });
}

function start(e) {
  drawing = true;
  pos = getPos(e);
  detect(pos);
  drawLines();
}

function move(e) {
  if (!drawing) return;
  pos = getPos(e);
  detect(pos);
  drawLines();
}

function end() {
  drawing = false;
  pos = null;
  drawLines();

  const finalPattern = pattern.map(n => n + 1).join("-");
  console.log("Patrón:", finalPattern);
}

/* ===============================
   LISTENERS
================================ */
["mousedown", "touchstart"].forEach(e =>
  linesCanvas.addEventListener(e, start, { passive: false })
);
["mousemove", "touchmove"].forEach(e =>
  linesCanvas.addEventListener(e, move, { passive: false })
);
["mouseup", "touchend"].forEach(e =>
  document.addEventListener(e, end)
);

/* ===============================
   INIT
================================ */
resizeCanvas();
window.addEventListener("resize", resizeCanvas);