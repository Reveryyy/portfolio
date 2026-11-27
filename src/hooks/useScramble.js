import { useEffect, useRef, useState } from "react";

const GLYPHS = "░▒▓<>/\\{}[]#*+=$%&!?01";

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

function blank(text) {
  return text.replace(/[^\s]/g, " ");
}

// Rivela il testo da sinistra a destra, mescolando i caratteri non ancora
// "decifrati". Spazi e a capo restano fermi così l'ASCII art non si deforma.
export default function useScramble(
  text,
  { duration = 900, delay = 0, trigger = 0, startHidden = false, onDone } = {},
) {
  // null = nessuna animazione in corso, mostra il testo vero
  const [scrambled, setScrambled] = useState(() => (startHidden ? blank(text) : null));
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let frame;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => {
        setScrambled(null);
        doneRef.current?.();
      });
      return () => cancelAnimationFrame(frame);
    }

    const lines = text.split("\n");
    const width = Math.max(...lines.map((l) => l.length));
    // ogni carattere ha una sua soglia: colonna + un po' di rumore
    const thresholds = lines.map((l) =>
      [...l].map((_, col) => (col / Math.max(1, width)) * 0.75 + Math.random() * 0.25),
    );

    let startedAt = null;

    function tick(now) {
      if (startedAt === null) startedAt = now + delay;
      const progress = (now - startedAt) / duration;

      if (progress >= 1) {
        setScrambled(null);
        doneRef.current?.();
        return;
      }

      if (progress >= 0) {
        setScrambled(
          lines
            .map((line, row) =>
              [...line]
                .map((ch, col) =>
                  ch === " " || progress >= thresholds[row][col] ? ch : randomGlyph(),
                )
                .join(""),
            )
            .join("\n"),
        );
      }
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, delay, trigger]);

  return scrambled ?? text;
}
