import styles from "./Hero.module.scss";

interface HeroProps {
  status: string;
  title: string;
  subtitle: string;
  hint: string;
}

export function Hero({ status, title, subtitle, hint }: HeroProps) {
  return (
    <section className={styles.hero} data-scene="paper">
      <p className={styles.status}>
        {status}
        <span className={styles.dots} aria-hidden="true">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>{subtitle}</p>
      <p className={styles.hint}>
        <span className={styles.arrow} aria-hidden="true">
          ↓
        </span>
        {hint}
      </p>
    </section>
  );
}
