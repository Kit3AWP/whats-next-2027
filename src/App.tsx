import { HERO_CONTENT, POLL_CONTENT, TIMELINE_SECTIONS } from "./data/content";
import { Hero } from "./components/Hero/Hero";
import { TimelineSection } from "./components/TimelineSection/TimelineSection";
import { StagePoll } from "./components/StagePoll/StagePoll";
import { SnakePath } from "./components/SnakePath/SnakePath";
import { useSceneObserver } from "./hooks/useSceneObserver";
import styles from "./App.module.scss";

export const App = () => {
  useSceneObserver();

  return (
    <div className={styles.viewport}>
      <aside className={styles.desktopHint} aria-hidden="true">
        <span>Створено для вертикального перегляду</span>
        <small>Краще відкрити зі смартфона</small>
      </aside>

      <div className={styles.phoneFrame}>
        <main className={styles.content}>
          <Hero
            status={HERO_CONTENT.status}
            title={HERO_CONTENT.title}
            subtitle={HERO_CONTENT.subtitle}
            hint={HERO_CONTENT.hint}
          />

          <div className={styles.storyArea}>
            <SnakePath />
            {TIMELINE_SECTIONS.map((section, index) => (
              <TimelineSection
                key={section.id}
                section={section}
                rail={index % 2 === 0 ? "left" : "right"}
              />
            ))}
          </div>

          <StagePoll
            eyebrow={POLL_CONTENT.eyebrow}
            heading={POLL_CONTENT.heading}
            subtitle={POLL_CONTENT.subtitle}
            options={POLL_CONTENT.options}
          />

          <footer className={styles.footer}>
            <span>WHAT’S NEXT? · 2027</span>
            <span aria-hidden="true">·</span>
            <a href="https://maksym-portfolio-three.vercel.app" target="_blank" rel="noreferrer">
              Portfolio
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
