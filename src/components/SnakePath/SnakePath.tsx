import { useEffect, useRef } from 'react';
import styles from './SnakePath.module.scss';

export function SnakePath() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const guideRef = useRef<SVGPathElement>(null);
  const inkRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    const guide = guideRef.current;
    const ink = inkRef.current;
    const dot = dotRef.current;
    const container = wrap?.parentElement;
    if (!wrap || !svg || !guide || !ink || !dot || !container) return;

    let length = 0;
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const rect = wrap.getBoundingClientRect();
      if (rect.height <= 0 || length === 0) return;

      const focusY = window.innerHeight * 0.55;
      const raw = (focusY - rect.top) / rect.height;
      const progress = Math.min(1, Math.max(0, raw));

      ink.style.strokeDashoffset = `${length * (1 - progress)}`;

      const pt = ink.getPointAtLength(length * progress);
      dot.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
      dot.style.opacity = progress > 0.005 ? '1' : '0';
    };

    const buildPath = () => {
      const wrapRect = wrap.getBoundingClientRect();
      const blocks = Array.from(
        container.querySelectorAll<HTMLElement>('[data-rail]'),
      );
      if (wrapRect.width <= 0 || blocks.length === 0) return;

      svg.setAttribute('viewBox', `0 0 ${wrapRect.width} ${wrapRect.height}`);

      const leftX = 6;
      const rightX = wrapRect.width - 6;

      let d = '';
      let prevX = leftX;
      let prevY = 0;

      blocks.forEach((block, index) => {
        const r = block.getBoundingClientRect();
        const side = block.dataset.rail === 'right' ? 'right' : 'left';
        const x = side === 'right' ? rightX : leftX;
        const topY = r.top - wrapRect.top;
        const bottomY = r.bottom - wrapRect.top;

        if (index === 0) {
          d += `M ${x} ${topY}`;
        } else {
          const midY = (prevY + topY) / 2;
          d += ` C ${prevX} ${midY}, ${x} ${midY}, ${x} ${topY}`;
        }

        d += ` L ${x} ${bottomY}`;
        prevX = x;
        prevY = bottomY;
      });

      guide.setAttribute('d', d);
      ink.setAttribute('d', d);

      length = ink.getTotalLength();
      ink.style.strokeDasharray = `${length}`;
      updateProgress();
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    const resizeObserver = new ResizeObserver(buildPath);
    resizeObserver.observe(container);

    buildPath();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', buildPath, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', buildPath);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.trackWrap} aria-hidden="true">
      <svg ref={svgRef} className={styles.svg}>
        <path ref={guideRef} className={styles.guide} />
        <path ref={inkRef} className={styles.ink} />
      </svg>
      <div ref={dotRef} className={styles.dot} />
    </div>
  );
}