import Sezione from "../layout/Sezione";
import percorso from "../../objects/Percorso";
import style from "./Direction.module.css";

export default function Direction({ t, language }) {
  return (
    <Sezione id="percorso" numero="02" titolo={t.titolo_percorso}>
      <ol className={style.timeline}>
        {percorso.map((p) => (
          <li key={p.nome_it} className={style.step}>
            <span className={style.node} aria-hidden="true">◆</span>
            <p className={style.date}>
              {p.inizio} ── {p.fine === "oggi" ? t.oggi : p.fine}
            </p>
            <h3 className={style.name}>{language === "it" ? p.nome_it : p.nome_en}</h3>
            <p className={style.description}>
              {language === "it" ? p.description_it : p.description_en}
            </p>
          </li>
        ))}
      </ol>
    </Sezione>
  );
}
