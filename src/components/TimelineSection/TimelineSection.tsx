import { useEffect, useRef, useState } from "react";
import type { TimelineSectionData } from "../../types/timeline";
import styles from "./TimelineSection.module.scss";

interface TimelineSectionProps {
  section: TimelineSectionData;
  rail: "left" | "right";
}

export function TimelineSection({ section, rail }: TimelineSectionProps) {
  const [visibleIds, setVisibleIds] = useState<string[]>([]);
  const [activeChipId, setActiveChipId] = useState<string | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("data-item-id");
          if (!id) return;
          setVisibleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );

    itemRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`${styles.section} ${section.dashed ? styles.dashed : ""}`}
      data-scene={section.scene}
      data-rail={rail}
    >
      <header className={styles.header}>
        <p className={styles.eyebrow}>{section.eyebrow}</p>
        <h2 className={styles.heading}>{section.heading}</h2>
      </header>

      <div className={styles.list}>
        {section.items.map((item, idx) => {
          const isVisible = visibleIds.includes(item.id);
          const activeChip = item.chips?.find((c) => c.id === activeChipId);

          return (
            <article
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              data-item-id={item.id}
              className={`${styles.card} ${isVisible ? styles.visible : ""} ${
                item.effect === "flicker" ? styles.flicker : ""
              }`}
            >
              <p className={styles.index}>{item.index}</p>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.text}>{item.text}</p>

              {item.chips && (
                <div className={styles.chipsBlock}>
                  <div className={styles.chips}>
                    {item.chips.map((chip) => {
                      const isActive = chip.id === activeChipId;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          className={`${styles.chip} ${
                            isActive ? styles.chipActive : ""
                          }`}
                          onClick={() =>
                            setActiveChipId((prev) =>
                              prev === chip.id ? null : chip.id,
                            )
                          }
                          aria-expanded={isActive}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>

                  {activeChip && (
                    <p className={styles.chipDetail}>{activeChip.detail}</p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
