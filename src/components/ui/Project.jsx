import { useState } from "react";
import useScramble from "../../hooks/useScramble";
import style from "./Project.module.css";

export default function Project({ progetto, language, index }) {
  const [hover, setHover] = useState(0);
  const nome = language === "it" ? progetto.nome_it : progetto.nome_en;
  const title = useScramble(nome, { duration: 450, trigger: hover });

  return (
    <a
      className={style.project}
      href={progetto.github}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHover((h) => h + 1)}
    >
      <span className={`${style.corner} ${style.tl}`} aria-hidden="true">┌</span>
      <span className={`${style.corner} ${style.tr}`} aria-hidden="true">┐</span>
      <span className={`${style.corner} ${style.bl}`} aria-hidden="true">└</span>
      <span className={`${style.corner} ${style.br}`} aria-hidden="true">┘</span>

      <div className={style.top}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span>{progetto.anno}</span>
      </div>
      <h3 className={style.title} aria-label={nome}>
        <span aria-hidden="true">{title}</span>
      </h3>
      <p className={style.description}>
        {language === "it" ? progetto.description_it : progetto.description_en}
      </p>
      <ul className={style.tags}>
        {[...new Set(progetto.tags)].map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <div className={style.status}>
        <span>
          <span className={style.dot}>●</span>
          {language === "it" ? progetto.stato_it : progetto.stato_en}
        </span>
        <span className={style.arrow}>↗</span>
      </div>
    </a>
  );
}
