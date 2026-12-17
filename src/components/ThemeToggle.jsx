import React, { useEffect, useState } from "react";

const current = () => document.documentElement.dataset.theme || "light";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0e0f12" : "#fbfaf8");
    try { localStorage.setItem("xc-theme", theme); } catch (e) {}
  }, [theme]);

  const dark = theme === "dark";
  return (
    <button
      className={`theme-toggle ${dark ? "is-dark" : ""}`}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      title={dark ? "Modo claro" : "Modo oscuro"}
    >
      <span className="tt-track">
        <span className="tt-knob">
          <svg className="tt-sun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          <svg className="tt-moon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 13.2A8.5 8.5 0 1 1 10.8 3a6.6 6.6 0 0 0 10.2 10.2z" /></svg>
        </span>
      </span>
    </button>
  );
}
