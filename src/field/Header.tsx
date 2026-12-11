import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon.tsx";
import { assetUrl } from "../lib/urls.ts";

export function Brand() {
  return (
    <>
      <svg className="brand-symbol" viewBox="0 0 40 40" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="6">
          <path d="M20 1v38M3.5 10.5l33 19M3.5 29.5l33-19" />
        </g>
      </svg>
      <span>Yahya Menkari</span>
    </>
  );
}

export function Header({ enhanced }: { enhanced: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.current?.open) return;
      menu.current.open = false;
      menu.current.querySelector("summary")?.focus();
    };
    const outside = (event: MouseEvent) => {
      if (menu.current && !event.composedPath().includes(menu.current))
        menu.current.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    const scroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function theme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* Preference remains usable without storage. */
    }
  }
  const links = (
    <>
      <a href="#projects">Selected work</a>
      <a href="#expertise">Expertise</a>
      <a href="#about">About</a>
      <a href="#contact">
        Let's talk <Icon name="arrow" />
      </a>
    </>
  );
  return (
    <header className={`studio-header${scrolled ? " is-scrolled" : ""}`}>
      <a className="studio-brand" href="#home" aria-label="Yahya Menkari, home">
        <Brand />
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links}
      </nav>
      <div className="header-tools">
        <a
          className="resume-link"
          href={assetUrl("YahyaMenkari-CV-2026-ATS.pdf")}
          target="_blank"
          rel="noreferrer"
        >
          Resume <Icon name="download" />
        </a>
        {enhanced && (
          <button
            className="icon-button"
            type="button"
            onClick={theme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </button>
        )}
        <details
          className="mobile-menu"
          ref={menu}
          onToggle={(event) => {
            if (event.currentTarget.open)
              event.currentTarget
                .querySelector<HTMLAnchorElement>("nav a")
                ?.focus();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab" || !menu.current?.open) return;
            const items = [
              ...menu.current.querySelectorAll<HTMLElement>("summary, nav a"),
            ];
            const first = items[0],
              last = items.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
        >
          <summary aria-label="Main menu">
            <Icon name="menu" />
          </summary>
          <nav
            aria-label="Mobile navigation"
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {links}
            <a
              href={assetUrl("YahyaMenkari-CV-2026.pdf")}
              target="_blank"
              rel="noreferrer"
            >
              Visual resume <Icon name="download" />
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
