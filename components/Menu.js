"use client";

import { useEffect, useRef } from "react";
import { menuColumns } from "@/lib/sections";
import styles from "./Menu.module.css";

/**
 * Full-screen slide-in overlay menu. Controlled by Navbar.
 * Closes on Escape, backdrop click, or selecting a link.
 */
export default function Menu({ open, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    // move focus into the panel for keyboard users
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="overlay-menu"
      className={`${styles.overlay} ${open ? styles.open : ""}`}
      aria-hidden={!open}
      onClick={onClose}
    >
      <aside
        ref={panelRef}
        tabIndex={-1}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close menu"
        >
          Close
        </button>

        <div className={styles.columns}>
          {menuColumns.map((col) => (
            <div key={col.heading} className={styles.col}>
              <h2 className={styles.heading}>{col.heading}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className={styles.link}
                      onClick={onClose}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className={styles.note}>
          Educational clone — links scroll within this single-page demo.
        </p>
      </aside>
    </div>
  );
}
