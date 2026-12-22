import { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import source from "../content/portfolio.json";

type Lang = "tr" | "en";
type Local<T> = Record<Lang, T>;
type Locale = typeof source.locales.tr;
type Portfolio = Record<"name" | "origin", string> & {
  projects: { name: string; href: string }[];
  technologies: string[];
  locales: Local<Locale>;
};
const data: Portfolio = source;
const icons: Record<string, string> = {
  "C#": "csharp",
  TypeScript: "typescript",
  Python: "python",
  Solidity: "solidity",
  "ASP.NET Core": "dotnetcore",
  "REST API": "rest",
  React: "react",
  Vite: "vitejs",
  PostgreSQL: "postgresql",
  OpenRPA: "openrpa",
  Git: "git",
  GitHub: "github",
  Docker: "docker",
  Claude: "claude",
  Codex: "codex",
  OpenCode: "opencode-icon",
};
const sections = Object.keys(data.locales.tr.nav) as (keyof Locale["nav"])[];
function preference(key: string, value: string) {
  document.documentElement.dataset[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function Logo() {
  return (
    <a href="#top" aria-label={data.name}>
      <img className="logo" src="/logo.svg" alt={data.name} />
    </a>
  );
}
function Links({ t }: { t: Locale }) {
  return (
    <>
      {sections.map((id) => (
        <a key={id} href={"#" + id}>
          {t.nav[id]}
        </a>
      ))}
    </>
  );
}
function Header({ lang, t }: { lang: Lang; t: Locale }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("");
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    if (open) document.querySelector<HTMLAnchorElement>("#nav a")?.focus();
    function scroll() {
      const current = sections
        .filter(
          (s) =>
            document.getElementById(s)!.getBoundingClientRect().top <=
            innerHeight * 0.35,
        )
        .pop();
      setActive(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3
          ? "stack"
          : current || "",
      );
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
        menu.current?.focus();
      }
    }
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Logo />
      <nav
        id="nav"
        className={open ? "open" : ""}
        onClick={() => setOpen(false)}
      >
        <Links t={t} />
      </nav>
      <div className="languages" role="group" aria-label={t.language}>
        {(["tr", "en"] as const).map((l) => (
          <a
            key={l}
            lang={l}
            href={(l === "tr" ? "/" : "/en/") + (active ? "#" + active : "")}
            aria-current={l === lang ? "page" : undefined}
          >
            {l.toUpperCase()}
          </a>
        ))}
      </div>
      <button
        className="circle theme"
        aria-label={dark ? t.light : t.dark}
        onClick={() => {
          preference("theme", dark ? "light" : "dark");
          setDark(!dark);
        }}
      >
        {dark ? <Sun /> : <Moon />}
      </button>
      <button
        ref={menu}
        className="hamburger"
        aria-controls="nav"
        aria-expanded={open}
        aria-label={open ? t.menuClose : t.menuOpen}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function About({ t }: { t: Locale }) {
  return (
    <section id="about">
      <div>
        <h2>{t.about}</h2>
        {t.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}
function Stack({ t }: { t: Locale }) {
  return (
    <section id="stack">
      <h2>{t.stack}</h2>
      <ul id="tools">
        {data.technologies.map((item) => (
          <li key={item}>
            <img
              alt=""
              src={
                "/icons/" + icons[item] + (item === "OpenRPA" ? ".png" : ".svg")
              }
            />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
function Footer({ t }: { t: Locale }) {
  return (
    <footer>
      <div className="row">
        <Logo />
        <div>
          {data.name}
          <small>{t.title}</small>
        </div>
        <nav>
          <Links t={t} />
        </nav>
      </div>
      <div className="row">
        <small>
          © {new Date().getFullYear()} {data.name}
        </small>
        <a href="#top">
          {t.top}
          <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
export default function App({ lang }: { lang: Lang }) {
  const t = data.locales[lang],
    h = t.hero;
  return (
    <div id="top">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Header lang={lang} t={t} />
      <main id="main">
        <div className="hero">
          <div className="intro">
            <div className="greeting">
              {h.greeting.includes(data.name) ? (
                <>
                  {h.greeting.split(data.name)[0]}
                  <i>
                    {data.name}
                    {h.greeting.split(data.name)[1]}
                  </i>
                </>
              ) : (
                h.greeting
              )}
            </div>
            <h1>{t.title}</h1>
            <em>{h.tagline}</em>
            <p>{h.intro}</p>
            <div className="actions">
              <a className="pill primary" href="#projects">
                {h.projects}
                <ArrowDownRight />
              </a>
            </div>
          </div>
        </div>
        <section id="projects">
          <h2>{t.projects}</h2>
          {data.projects.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {p.name}
              <ArrowUpRight />
            </a>
          ))}
        </section>
        <About t={t} />
        <Stack t={t} />
      </main>
      <Footer t={t} />
    </div>
  );
}
