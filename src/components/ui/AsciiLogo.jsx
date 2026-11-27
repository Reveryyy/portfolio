import { useCallback, useRef } from "react";
import useScramble from "../../hooks/useScramble";
import style from "./AsciiLogo.module.css";

// "REVERYY" in stile ANSI Shadow
const LOGO = [
  "██████╗ ███████╗██╗   ██╗███████╗██████╗ ██╗   ██╗██╗   ██╗",
  "██╔══██╗██╔════╝██║   ██║██╔════╝██╔══██╗╚██╗ ██╔╝╚██╗ ██╔╝",
  "██████╔╝█████╗  ██║   ██║█████╗  ██████╔╝ ╚████╔╝  ╚████╔╝ ",
  "██╔══██╗██╔══╝  ╚██╗ ██╔╝██╔══╝  ██╔══██╗  ╚██╔╝    ╚██╔╝  ",
  "██║  ██║███████╗ ╚████╔╝ ███████╗██║  ██║   ██║      ██║   ",
  "╚═╝  ╚═╝╚══════╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝   ╚═╝      ╚═╝   ",
].join("\n");

export default function AsciiLogo({ onDecoded, trigger }) {
  const ref = useRef(null);

  const handleDone = useCallback(() => {
    if (!ref.current || !onDecoded) return;
    const rect = ref.current.getBoundingClientRect();
    onDecoded(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }, [onDecoded]);

  const text = useScramble(LOGO, {
    duration: 1300,
    delay: 250,
    trigger,
    startHidden: true,
    onDone: handleDone,
  });

  return (
    <h1 className={style.logo} aria-label="Reveryy">
      <pre ref={ref} aria-hidden="true">
        {text}
      </pre>
    </h1>
  );
}
