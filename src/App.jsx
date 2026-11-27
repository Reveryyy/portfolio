import { useEffect, useState } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Introduction from "./components/section/Introduction";
import Projects from "./components/section/Projects";
import Direction from "./components/section/Direction";
import Skill from "./components/section/Skill";
import Contacts from "./components/section/Contacts";
import traduzioni from "./objects/Traduzioni";

export default function App() {
  const [language, setLanguage] = useState(
    () => localStorage.getItem("lingua") ?? "it",
  );
  const t = traduzioni[language];

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("lingua", language);
  }, [language]);

  return (
    <>
      <Header
        t={t}
        language={language}
        onCambiaLingua={() => setLanguage((l) => (l === "it" ? "en" : "it"))}
      />
      <main>
        <Introduction t={t} />
        <Projects t={t} language={language} />
        <Direction t={t} language={language} />
        <Skill t={t} />
        <Contacts t={t} />
      </main>
      <Footer />
    </>
  );
}
