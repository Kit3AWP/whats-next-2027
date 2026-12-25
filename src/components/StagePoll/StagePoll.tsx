import { useState } from 'react';
import type { PollOption } from '../../types/timeline';
import styles from './StagePoll.module.scss';

const STORAGE_KEY = 'whats-next-stage-v1';

interface StagePollProps {
  eyebrow: string;
  heading: string;
  subtitle: string;
  options: PollOption[];
}

function getSavedStage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function StagePoll({
  eyebrow,
  heading,
  subtitle,
  options,
}: StagePollProps) {
  const [selectedId, setSelectedId] = useState<string | null>(getSavedStage);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const selectedOption = options.find((opt) => opt.id === selectedId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore storage errors in private browsing
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'WHAT’S NEXT? — 2027',
      text: 'Інтерактивна історія про шлях в ІТ у 2027 році. На якому етапі зараз ти?',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareNote('Посилання скопійовано');
        window.setTimeout(() => setShareNote(null), 2500);
      }
    } catch {
      // користувач міг просто закрити меню Share
    }
  };

  return (
    <section className={styles.poll} data-scene="dawn">
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 className={styles.heading}>{heading}</h2>
      <p className={styles.subtitle}>{subtitle}</p>

      <div className={styles.options}>
        {options.map((option) => {
          const isSelected = option.id === selectedId;
          return (
            <button
              key={option.id}
              type="button"
              className={`${styles.option} ${
                isSelected ? styles.selected : ''
              }`}
              onClick={() => handleSelect(option.id)}
              aria-pressed={isSelected}
            >
              {selectedId && (
                <span
                  className={styles.fillBar}
                  style={{
                    transform: `scaleX(${option.basePercent / 100})`,
                  }}
                  aria-hidden="true"
                />
              )}
              <span className={styles.optionLabel}>{option.label}</span>
              {selectedId && (
                <span className={styles.optionPercent}>
                  {option.basePercent}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div className={styles.result} role="status">
          <p className={styles.resultText}>{selectedOption.response}</p>
          <p className={styles.resultStat}>
            {selectedOption.basePercent}% відвідувачів зараз на тому ж етапі
          </p>
          <button
            type="button"
            className={styles.shareBtn}
            onClick={handleShare}
          >
            {shareNote ?? 'Поділитися сайтом'}
          </button>
        </div>
      )}
    </section>
  );
}