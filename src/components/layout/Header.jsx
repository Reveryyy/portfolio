import { useEffect, useState } from "react";
import style from "./Header.module.css";

export default function Header({ t, language, onCambiaLingua }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const voci = [
    { href: "#progetti", label: t.menu_progetti },
    { href: "#percorso", label: t.menu_percorso },
    { href: "#competenze", label: t.menu_competenze },
    { href: "#contatti", label: t.menu_contatti },
  ];

  return (
    <header className={`${style.header} ${scrolled ? style.scrolled : ""}`}>
      <div className={style.inner}>
        <a href="#home" className={style.mark} aria-label="home">
          <span className={style.bracket}>[</span>r<span className={style.bracket}>]</span>
        </a>
        <nav className={style.nav}>
          {voci.map((v, i) => (
            <a key={v.href} href={v.href}>
              <span className={style.num}>{String(i + 1).padStart(2, "0")}</span>
              {v.label}
            </a>
          ))}
        </nav>
        <button
          className={style.lang}
          onClick={onCambiaLingua}
          aria-label={language === "it" ? "Switch to English" : "Passa all'italiano"}
        >
          <span className={language === "it" ? style.on : ""}>IT</span>
          <span className={style.sep}>/</span>
          <span className={language === "en" ? style.on : ""}>EN</span>
        </button>
      </div>
    </header>
  );
}
