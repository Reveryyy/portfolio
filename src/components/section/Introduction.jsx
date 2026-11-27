import { useCallback, useEffect, useRef, useState } from "react";
import AsciiField from "../ui/AsciiField";
import AsciiLogo from "../ui/AsciiLogo";
import progetti from "../../objects/Progetti";
import linguaggi from "../../objects/Linguaggi";
import style from "./Introduction.module.css";

const pad = (n) => String(n).padStart(2, "0");

const GITHUB = "https://github.com/Reveryyy";
const VOCI_TASTI = {
  1: "#progetti",
  2: "#percorso",
  3: "#competenze",
  4: "#contatti",
  g: GITHUB,
};

export default function Introduction({ t }) {
  const sectionRef = useRef(null);
  const fieldRef = useRef(null);
  const [decode, setDecode] = useState(0);
  const anni = new Date().getFullYear() - 2021;

  // coordinate di pagina -> coordinate normalizzate della hero
  const burstAt = useCallback((clientX, clientY) => {
    const rect = sectionRef.current.getBoundingClientRect();
    fieldRef.current?.burst(
      (clientX - rect.left) / rect.width,
      (clientY - rect.top) / rect.height,
    );
  }, []);

  function handleClick(e) {
    if (e.target.closest("a, button")) return;
    if (e.target.closest("h1")) setDecode((d) => d + 1);
    burstAt(e.clientX, e.clientY);
  }

  const voci = [
    { key: "1", href: "#progetti", label: t.menu_progetti },
    { key: "2", href: "#percorso", label: t.menu_percorso },
    { key: "3", href: "#competenze", label: t.menu_competenze },
    { key: "4", href: "#contatti", label: t.menu_contatti },
    { key: "g", href: GITHUB, label: "github", external: true },
  ];

  // i tasti del menu funzionano davvero, come in una TUI
  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, [contenteditable]")) return;
      const voce = VOCI_TASTI[e.key.toLowerCase()];
      if (!voce) return;
      if (voce.startsWith("#")) {
        document.querySelector(voce)?.scrollIntoView();
      } else {
        window.open(voce, "_blank", "noopener,noreferrer");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section id="home" ref={sectionRef} className={style.hero} onClick={handleClick}>
      <AsciiField ref={fieldRef} />
      <div className={style.vignette} aria-hidden="true" />

      <div className={style.content}>
        <p className={style.prompt}>
          <span className={style.path}>~/reveryy</span>
          <span className={style.dollar}>$</span>
          {t.hero_prompt}
          <span className={style.caret} aria-hidden="true" />
        </p>

        <AsciiLogo trigger={decode} onDecoded={burstAt} />

        <p className={style.desc}>{t.intro_desc1}</p>

        <nav className={style.nav}>
          {voci.map((v) => (
            <a
              key={v.key}
              href={v.href}
              aria-keyshortcuts={v.key}
              {...(v.external && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <kbd className={style.key}>{v.key}</kbd>
              <span className={style.label}>{v.label}</span>
              {v.external && <span className={style.ext}>↗</span>}
            </a>
          ))}
        </nav>

        <dl className={style.stats}>
          <div>
            <dt>{t.intro_anni_codice}</dt>
            <dd>[{pad(anni)}]</dd>
          </div>
          <div>
            <dt>{t.intro_progetti}</dt>
            <dd>[{pad(progetti.length)}]</dd>
          </div>
          <div>
            <dt>{t.intro_linguaggi}</dt>
            <dd>[{pad(linguaggi.length)}]</dd>
          </div>
        </dl>
      </div>

      <div className={style.bottom}>
        <span aria-hidden="true">✦ {t.hero_hint}</span>
        <a href="#progetti" className={style.scroll}>
          {t.hero_scroll} ↓
        </a>
      </div>
    </section>
  );
}
