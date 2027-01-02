import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { motion } from "framer-motion";
import type { PollOption } from "../../types/timeline";
import styles from "./StagePoll.module.scss";
import { trackEvent } from "../../lib/analytics";

const STORAGE_KEY = "whats-next-stage-v1";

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

type PollResultRow = {
  option_id: string;
  votes: number | string;
};

async function fetchVotes(): Promise<Record<string, number> | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.rpc("get_poll_results");
    if (error || !Array.isArray(data)) {
      console.error("Supabase rpc error:", error);
      return null;
    }

    const counts: Record<string, number> = {};
    for (const row of data as PollResultRow[]) {
      counts[row.option_id] = Number(row.votes);
    }
    return counts;
  } catch (err) {
    console.error("Supabase fetch failed:", err);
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

  const [votes, setVotes] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;

    fetchVotes().then((counts) => {
      if (active && counts) {
        setVotes(counts);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const selectedOption = options.find((opt) => opt.id === selectedId);

  const totalVotes = Object.values(votes).reduce((sum, n) => sum + n, 0);

  const getCount = (id: string) => votes[id] ?? 0;

  const getPercent = (id: string) => {
    if (totalVotes === 0) return 0;
    return Math.round((getCount(id) / totalVotes) * 100);
  };

  const selectedCount = selectedOption ? getCount(selectedOption.id) : 0;
  const selectedPercent = selectedOption ? getPercent(selectedOption.id) : 0;

  const handleSelect = async (id: string) => {
    if (selectedId) return;

    trackEvent("poll_vote", { stage: id });

    setSelectedId(id);

    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore storage errors in private browsing
    }

    if (!supabase) {
      console.warn("Supabase client is null — голос не відправлено");
      return;
    }

    try {
      const { error } = await supabase
        .from("poll_votes")
        .insert({ option_id: id });

      if (error) {
        console.error("Supabase insert error:", error);
        return;
      }

      const freshVotes = await fetchVotes();
      if (freshVotes) setVotes(freshVotes);
    } catch (err) {
      console.error("Supabase request failed:", err);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: "WHAT’S NEXT? — 2027",
      text: "Інтерактивна історія про шлях в ІТ у 2027 році. На якому етапі зараз ти?",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        trackEvent("share_click", { method: "native" });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        trackEvent("share_click", { method: "clipboard" });
        setShareNote("Посилання скопійовано");
        window.setTimeout(() => setShareNote(null), 2500);
      }
    } catch {
      // The user could simply close the share menu
    }
  };

  return (
    <section className={styles.poll} data-scene="dawn">
      <motion.p
        className={styles.eyebrow}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        onViewportEnter={() => trackEvent("poll_reached")}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {eyebrow}
      </motion.p>
      <motion.h2
        className={styles.heading}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        {heading}
      </motion.h2>
      <motion.p
        className={styles.subtitle}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        {subtitle}
      </motion.p>

      <div className={styles.options}>
        {options.map((option, index) => {
          const isSelected = option.id === selectedId;
          const percent = getPercent(option.id);
          const showStats = Boolean(selectedId) && totalVotes > 0;
          return (
            <motion.button
              key={option.id}
              type="button"
              className={`${styles.option} ${isSelected ? styles.selected : ""}`}
              onClick={() => handleSelect(option.id)}
              aria-pressed={isSelected}
              disabled={Boolean(selectedId)}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {showStats && (
                <span
                  className={styles.fillBar}
                  style={{
                    transform: `scaleX(${percent / 100})`,
                  }}
                  aria-hidden="true"
                />
              )}
              <span className={styles.optionLabel}>{option.label}</span>
              {showStats && (
                <span className={styles.optionPercent}>{percent}%</span>
              )}
            </motion.button>
          );
        })}
      </div>

      {selectedOption && (
        <div className={styles.result} role="status">
          <p className={styles.resultText}>{selectedOption.response}</p>
          <p className={styles.resultStat}>
            {totalVotes > 0
              ? `${selectedPercent}% (${selectedCount} з ${totalVotes}) зараз на тому ж етапі`
              : "Твій вибір збережено локально — статистика підтягнеться з бази"}
          </p>
          <button
            type="button"
            className={styles.shareBtn}
            onClick={handleShare}
          >
            {shareNote ?? "Поділитися сайтом"}
          </button>
        </div>
      )}
    </section>
  );
}
