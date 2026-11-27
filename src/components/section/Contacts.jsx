import Sezione from "../layout/Sezione";
import style from "./Contacts.module.css";

const contatti = [
  { cmd: "mail", label: "reveryycontact@gmail.com", href: "mailto:reveryycontact@gmail.com" },
  { cmd: "git", label: "github.com/reveryyy", href: "https://github.com/Reveryyy" },
  { cmd: "tg", label: "t.me/ImReveryy", href: "https://t.me/ImReveryy" },
];

export default function Contacts({ t }) {
  return (
    <Sezione id="contatti" numero="04" titolo={t.titolo_contatti}>
      <div className={style.row}>
        <div>
          <p className={style.title}>{t.parliamo_codice}</p>
          <p className={style.description}>
            {t.contatti_desc1}
            <br />
            {t.contatti_desc2}
          </p>
        </div>

        <div className={style.terminal}>
          <div className={style.bar}>
            <span className={style.dots} aria-hidden="true">● ● ●</span>
            <span>reveryy@contatti: ~</span>
          </div>
          <ul className={style.lines}>
            {contatti.map((c) => (
              <li key={c.cmd}>
                <span className={style.dollar}>$</span>
                <span className={style.cmd}>{c.cmd}</span>
                <a href={c.href} target="_blank" rel="noopener noreferrer">
                  {c.label} <span className={style.arrow}>↗</span>
                </a>
              </li>
            ))}
            <li>
              <span className={style.dollar}>$</span>
              <span className={style.caret} aria-hidden="true" />
            </li>
          </ul>
        </div>
      </div>
    </Sezione>
  );
}
