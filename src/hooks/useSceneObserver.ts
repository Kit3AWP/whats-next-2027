import { useEffect } from 'react';

export function useSceneObserver() {
  useEffect(() => {
    document.documentElement.dataset.scene = 'paper';

    const sections =
      document.querySelectorAll<HTMLElement>('section[data-scene]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const scene = entry.target.getAttribute('data-scene');
          if (scene) {
            document.documentElement.dataset.scene = scene;
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);
}