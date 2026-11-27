import style from "./Sezione.module.css";

// Sezione con intestazione stile terminale: "02 ── progetti ─────── 3"
export default function Sezione({ id, numero, titolo, extra, className = "", children }) {
  return (
    <section id={id} className={`${style.section} ${className}`}>
      <div className={style.head}>
        <span className={style.num}>{numero}</span>
        <span className={style.dash}>──</span>
        <h2 className={style.title}>{titolo}</h2>
        <span className={style.rule} aria-hidden="true">
          {"─".repeat(160)}
        </span>
        {extra && <span className={style.extra}>{extra}</span>}
      </div>
      {children}
    </section>
  );
}
