"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/lib/sections";
import Menu from "./Menu";
import styles from "./Navbar.module.css";

/**
 * Fixed, transparent-over-hero navigation. Gains a subtle dark wash once the
 * user scrolls, and owns the slide-in overlay menu state.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the overlay menu is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}
        data-testid="navbar"
      >
        <div className={styles.inner}>
          <a href="#top" className={styles.wordmark} aria-label="SpaceX home">
            SPACE<span className={styles.x}>X</span>
          </a>

          <nav className={styles.links} aria-label="Primary">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className={styles.link}>
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={menuOpen}
            aria-controls="overlay-menu"
            onClick={() => setMenuOpen(true)}
          >
            Menu
          </button>
        </div>
      </header>

      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
