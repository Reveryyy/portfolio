import Sezione from "../layout/Sezione";
import competenze from "../../objects/Competenze";
import style from "./Skill.module.css";

// ogni gruppo è disegnato come l'output di `tree`
export default function Skill({ t }) {
  return (
    <Sezione id="competenze" numero="03" titolo={t.titolo_competenze}>
      <div className={style.grid}>
        {competenze.map((c) => (
          <div key={c.tipo} className={style.tree}>
            <p className={style.root}>
              {c.tipo === "strumenti" ? t.competenze_strumenti : c.tipo}
              <span>/</span>
            </p>
            <ul>
              {c.lista.map((l, i) => (
                <li key={l}>
                  <span className={style.branch} aria-hidden="true">
                    {i === c.lista.length - 1 ? "└── " : "├── "}
                  </span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sezione>
  );
}
