import { useEffect, useImperativeHandle, useRef } from "react";
import style from "./AsciiField.module.css";

// Campo topografico in ASCII: linee di livello che scorrono lente,
// si piegano attorno al cursore e "esplodono" in onde ad ogni click.
const CONFIG = {
  maxPixelRatio: 2,
  cell: { width: 12, height: 18, font: 12 },
  fps: { idle: 24, active: 50 },
  drift: 0.00011,
  field: {
    bands: 2.3, // quante linee di livello
    lineWidth: 0.3, // spessore della linea (0-1)
    lineJitter: 0.06,
    warpScale: 3.2,
    warpStrength: 0.9,
  },
  pointer: { easing: 0.1, radius: 0.28, bend: 0.75, glitchRadius: 0.11 },
  burst: { duration: 2600, width: 0.11, max: 4 },
  scan: { period: 9000, width: 0.018 },
  embers: 0.9993,
  hue: 354,
};

const RAMP = ".:+*#";
const BLOCKS = "·░▒▓";
const GLITCH = "01<>/\\{}[];=+*#$&%!?";
const LEVELS = 20;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash(x, y, seed = 0) {
  const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

function noise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y) {
  return noise(x, y) * 0.65 + noise(x * 2.1 + 9.2, y * 2.1 - 4.7) * 0.35;
}

// Palette pre-calcolate: un fillStyle per livello invece di uno per cella.
function buildPalette(lightFrom, lightTo, alphaFrom, alphaTo, sat) {
  return Array.from({ length: LEVELS }, (_, i) => {
    const k = i / (LEVELS - 1);
    const l = lightFrom + (lightTo - lightFrom) * k;
    const a = alphaFrom + (alphaTo - alphaFrom) * k;
    return `hsla(${CONFIG.hue}, ${sat}%, ${l}%, ${a})`;
  });
}

const COLD = buildPalette(11, 24, 0.3, 0.75, 55);
const HOT = buildPalette(18, 36, 0.4, 0.85, 65);

export default function AsciiField({ ref, className = "" }) {
  const canvasRef = useRef(null);
  const apiRef = useRef({});

  useImperativeHandle(ref, () => ({
    burst: (x, y) => apiRef.current.burst?.(x, y),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0.62, y: 0.45, tx: 0.62, ty: 0.45, active: false };
    const bursts = [];
    let ratio = 1;
    let frame = 0;
    let last = 0;
    let visible = true;
    const buckets = {
      cold: Array.from({ length: LEVELS }, () => []),
      hot: Array.from({ length: LEVELS }, () => []),
    };

    const api = apiRef.current;
    api.burst = (x, y) => {
      if (reduced.matches) return;
      bursts.push({ x, y, start: performance.now() });
      if (bursts.length > CONFIG.burst.max) bursts.shift();
    };

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, CONFIG.maxPixelRatio);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    function onPointer(e) {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / rect.width;
      pointer.ty = (e.clientY - rect.top) / rect.height;
      pointer.active = pointer.ty >= 0 && pointer.ty <= 1;
    }

    function draw(now) {
      const W = canvas.width;
      const H = canvas.height;
      if (!W || !H) return;

      const t = reduced.matches ? 0 : now * CONFIG.drift;
      const cw = CONFIG.cell.width * ratio;
      const ch = CONFIG.cell.height * ratio;
      const aspect = W / H;
      const { field, pointer: P, burst: B } = CONFIG;

      pointer.x += (pointer.tx - pointer.x) * P.easing;
      pointer.y += (pointer.ty - pointer.y) * P.easing;

      while (bursts.length && now - bursts[0].start > B.duration) bursts.shift();
      const live = bursts.map((b) => {
        const p = (now - b.start) / B.duration;
        return {
          x: b.x,
          y: b.y,
          r: p * Math.sqrt(aspect * aspect + 1) * 1.05,
          w: B.width * (1 + p * 0.6),
          life: 1 - p * p,
        };
      });

      const scanY = reduced.matches
        ? -1
        : ((now % CONFIG.scan.period) / CONFIG.scan.period) * 1.3 - 0.15;
      const glitchTick = Math.floor(now / 70);
      const emberTick = Math.floor(now / 380);

      for (const list of buckets.cold) list.length = 0;
      for (const list of buckets.hot) list.length = 0;

      const cols = Math.floor(W / cw);
      const rows = Math.floor(H / ch);
      const offX = (W - (cols - 1) * cw) / 2;
      const offY = (H - (rows - 1) * ch) / 2;

      for (let r = 0; r < rows; r++) {
        const y = offY + r * ch;
        const ny = y / H;
        const fadeY = Math.min(1, ny / 0.06, (1 - ny) / 0.06);

        for (let c = 0; c < cols; c++) {
          const x = offX + c * cw;
          const nx = x / W;
          const rnd = hash(c, r);

          // distanza dal cursore (corretta per l'aspect ratio)
          const pdx = (nx - pointer.x) * aspect;
          const pdy = ny - pointer.y;
          const pd = Math.sqrt(pdx * pdx + pdy * pdy);
          const bend = Math.exp(-(pd * pd) / (P.radius * P.radius)) * P.bend;

          const warp =
            (fbm(nx * field.warpScale * aspect + t * 0.9, ny * field.warpScale - t * 0.6) - 0.5) *
            2 *
            field.warpStrength;
          const signal =
            Math.sin(nx * 7.5 * aspect * 0.55 + ny * 2.2 + t * 1.1 + warp * 1.6) * 0.85 +
            Math.sin(ny * 9.0 - nx * 2.5 - t * 0.7) * 0.5 +
            warp +
            bend;

          // onda triangolare: 1 sulle isolinee, 0 in mezzo
          const f = signal * field.bands;
          const tri = 1 - Math.abs((f - Math.floor(f)) - 0.5) * 2;
          const edge = 1 - field.lineWidth - (rnd - 0.5) * field.lineJitter;
          let line = clamp01((tri - edge) / field.lineWidth);

          // scanline CRT: illumina anche il "vuoto" mentre passa
          let scan = 0;
          if (scanY > -0.1) {
            const d = (ny - scanY) / CONFIG.scan.width;
            scan = Math.exp(-d * d);
          }

          let wave = 0;
          for (let i = 0; i < live.length; i++) {
            const b = live[i];
            const bx = (nx - b.x) * aspect;
            const by = ny - b.y;
            const dist = Math.sqrt(bx * bx + by * by) + signal * 0.012;
            const k = (dist - b.r) / b.w;
            wave = Math.max(wave, Math.exp(-k * k * 2) * b.life);
          }

          const ember = hash(c, r, emberTick) > CONFIG.embers ? 1 : 0;
          const glitch =
            pointer.active && pd < P.glitchRadius
              ? 1 - pd / P.glitchRadius
              : 0;

          const base = line * 0.8 + scan * (0.1 + line * 0.5);
          const hot = Math.max(wave * (0.35 + line * 0.65), ember * 0.7, glitch * line);
          if (base < 0.04 && hot < 0.06) continue;

          const fadeX = Math.min(1, nx / 0.03, (1 - nx) / 0.03);
          const fade = fadeX * fadeY;

          let char;
          if (glitch > 0 && line > 0.2 && hash(c, r, glitchTick) < glitch) {
            char = GLITCH[Math.floor(hash(r, c, glitchTick) * GLITCH.length)];
          } else if (wave > 0.35) {
            char = BLOCKS[Math.min(3, Math.floor(wave * line * 4.2))];
          } else if (ember) {
            char = "*";
          } else {
            // nucleo della linea denso, bordi leggeri
            const level = clamp01(line * 0.85 + rnd * 0.3 - 0.1);
            char = RAMP[Math.min(RAMP.length - 1, Math.floor(level * RAMP.length))];
          }

          if (hot > base * 0.6) {
            const lvl = Math.floor(clamp01(hot * fade) * (LEVELS - 1));
            buckets.hot[lvl].push(x, y, char);
          } else {
            const lvl = Math.floor(clamp01(base * fade) * (LEVELS - 1));
            buckets.cold[lvl].push(x, y, char);
          }
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.font = `${CONFIG.cell.font * ratio}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      flush(buckets.cold, COLD);
      flush(buckets.hot, HOT);
    }

    function flush(lists, palette) {
      for (let l = 0; l < LEVELS; l++) {
        const list = lists[l];
        if (!list.length) continue;
        ctx.fillStyle = palette[l];
        for (let i = 0; i < list.length; i += 3) {
          ctx.fillText(list[i + 2], list[i], list[i + 1]);
        }
      }
    }

    function loop(now) {
      frame = requestAnimationFrame(loop);
      if (!visible) return;
      const fps = bursts.length || pointer.active ? CONFIG.fps.active : CONFIG.fps.idle;
      if (now - last < 1000 / fps) return;
      last = now;
      draw(now);
    }

    function start() {
      cancelAnimationFrame(frame);
      draw(performance.now());
      if (!reduced.matches) frame = requestAnimationFrame(loop);
    }

    function onResize() {
      resize();
      draw(performance.now());
    }

    function onLeave() {
      pointer.active = false;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize, { passive: true });
    reduced.addEventListener("change", start);
    resize();
    // il font del canvas va ridisegnato quando JetBrains Mono è pronto
    document.fonts?.ready.then(() => draw(performance.now()));
    start();

    return () => {
      api.burst = undefined;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`${style.canvas} ${className}`}
      aria-hidden="true"
    />
  );
}
