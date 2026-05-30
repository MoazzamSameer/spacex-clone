import styles from "./Footer.module.css";

const footerLinks = [
  { label: "Privacy Policy", href: "#subscribe" },
  { label: "Suppliers", href: "#subscribe" },
  { label: "Careers", href: "#subscribe" },
  { label: "Updates", href: "#subscribe" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copy}>
          {year} &copy; Educational SpaceX Clone — built for learning. Not
          affiliated with Space Exploration Technologies Corp.
        </p>
        <nav className={styles.links} aria-label="Footer">
          {footerLinks.map((l) => (
            <a key={l.label} href={l.href} className={styles.link}>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
