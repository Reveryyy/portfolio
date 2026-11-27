import { useMemo, useState } from "react";
import Sezione from "../layout/Sezione";
import Project from "../ui/Project";
import progetti from "../../objects/Progetti";
import style from "./Projects.module.css";

const TUTTI = "*";

export default function Projects({ t, language }) {
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState("recenti");
  const [tagActive, setTagActive] = useState(TUTTI);

  const tags = useMemo(() => [...new Set(progetti.flatMap((p) => p.tags))], []);

  const nome = (p) => (language === "it" ? p.nome_it : p.nome_en);
  const descrizione = (p) => (language === "it" ? p.description_it : p.description_en);

  const query = search.trim().toLowerCase();
  const visibili = progetti
    .filter((p) => tagActive === TUTTI || p.tags.includes(tagActive))
    .filter(
      (p) =>
        !query ||
        nome(p).toLowerCase().includes(query) ||
        descrizione(p).toLowerCase().includes(query),
    )
    .sort((a, b) =>
      order === "recenti" ? b.anno - a.anno : nome(a).localeCompare(nome(b)),
    );

  return (
    <Sezione
      id="progetti"
      numero="01"
      titolo={t.titolo_progetti}
      extra={`[${visibili.length}/${progetti.length}]`}
    >
      <div className={style.toolbar}>
        <label className={style.search}>
          <span className={style.prompt}>$ grep</span>
          <input
            type="text"
            placeholder={t.progetti_search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <button
          className={style.order}
          onClick={() => setOrder((o) => (o === "recenti" ? "A-Z" : "recenti"))}
        >
          --{t.progetti_ordina}=
          <span>{order === "recenti" ? t.progetti_recenti : "a-z"}</span>
        </button>
      </div>

      <div className={style.tags}>
        {[TUTTI, ...tags].map((tag) => (
          <button
            key={tag}
            onClick={() => setTagActive(tag)}
            className={`${style.tag} ${tagActive === tag ? style.active : ""}`}
          >
            {tag === TUTTI ? t.progetti_tag_tutti : tag}
          </button>
        ))}
      </div>

      {visibili.length ? (
        <div className={style.grid}>
          {visibili.map((p, i) => (
            <Project key={p.github} progetto={p} index={i} language={language} />
          ))}
        </div>
      ) : (
        <pre className={style.empty}>{`  ¯\\_(ツ)_/¯\n\n  ${t.progetti_vuoto}`}</pre>
      )}
    </Sezione>
  );
}
