import styles from "./Panel.module.css";

/**
 * A single full-viewport "scene" panel.
 *
 * Layering (back → front):
 *   .bg        — per-scene CSS gradient (always present; offline-safe fallback)
 *   .stars     — shared decorative starfield
 *   .imageLayer— optional real photo (only if `image` is set); covers the CSS
 *                scene when it loads, falls back to it if the URL fails
 *   .overlay   — dark wash for text legibility
 *   .content   — eyebrow / title / subtitle / CTAs
 *
 * `priority` marks the first panel as the page's <h1> (the hero).
 */
export default function Panel({ section, priority = false }) {
  const { id, scene, image, align, eyebrow, title, subtitle, ctas } = section;
  const Heading = priority ? "h1" : "h2";

  return (
    <section
      id={id}
      className={`${styles.panel} ${
        align === "bottom" ? styles.alignBottom : styles.alignCenter
      } ${image ? styles.hasImage : ""}`}
      data-testid={`panel-${id}`}
    >
      <div className={`${styles.bg} ${styles[scene] || ""}`} aria-hidden="true" />
      <div className={styles.stars} aria-hidden="true" />
      {image && (
        <div
          className={styles.imageLayer}
          style={{ backgroundImage: `url(${image})` }}
          aria-hidden="true"
        />
      )}
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.content}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Heading className="display-title">{title}</Heading>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {ctas?.length > 0 && (
          <div className={styles.ctas}>
            {ctas.map((cta) => (
              <a
                key={cta.label}
                href={cta.href}
                className={`btn ${cta.variant === "solid" ? "btn--solid" : ""}`}
              >
                {cta.label}
              </a>
            ))}
          </div>
        )}
      </div>

      {priority && (
        <span className={styles.scrollCue} aria-hidden="true" />
      )}
    </section>
  );
}
