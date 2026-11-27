import { useEffect, useState } from "react";
import style from "./Footer.module.css";

// il gatto sbatte le palpebre ogni tanto
export default function Footer() {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    let timeout;
    const schedule = () => {
      timeout = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 160);
        schedule();
      }, 2500 + Math.random() * 3500);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, []);

  const eyes = blink ? "-.-" : "o.o";

  return (
    <footer className={style.footer}>
      <pre className={style.cat} aria-hidden="true">
        {` /\\_/\\\n( ${eyes} )\n > ^ <`}
      </pre>
      <div className={style.row}>
        <p>© {new Date().getFullYear()} · Reveryy</p>
        <p className={style.dim}>react · vite · ascii</p>
      </div>
    </footer>
  );
}
