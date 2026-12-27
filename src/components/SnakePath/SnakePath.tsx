import { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import styles from "./SnakePath.module.scss";

export function SnakePath() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const guideRef = useRef<SVGPathElement>(null);
  const inkRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  const lengthRef = useRef(0);
  const cardsRef = useRef<{ el: HTMLElement; y: number }[]>([]);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start 55%", "end 55%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.0001,
    restSpeed: 0.001,
  });

  const moveDot = useCallback((progress: number) => {
    const ink = inkRef.current;
    const dot = dotRef.current;
    const length = lengthRef.current;
    if (!ink || !dot || length <= 0) return;

    const clamped = Math.min(1, Math.max(0, progress));

    const safeLen = Math.min(length, Math.max(0, length * clamped));
    const pt = ink.getPointAtLength(safeLen);

    dot.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
    dot.style.opacity = `${Math.min(1, clamped / 0.03)}`;

    dot.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
    dot.style.opacity = clamped > 0.005 ? "1" : "0";

    cardsRef.current.forEach(({ el, y }) => {
      el.dataset.passed = clamped > 0.002 && pt.y >= y - 1 ? "true" : "false";
    });
  }, []);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    moveDot(latest);
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    const guide = guideRef.current;
    const ink = inkRef.current;
    const dot = dotRef.current;
    const container = wrap?.parentElement;
    if (!wrap || !svg || !guide || !ink || !dot || !container) return;

    const buildPath = () => {
      const wrapRect = wrap.getBoundingClientRect();
      const blocks = Array.from(
        container.querySelectorAll<HTMLElement>("[data-rail]"),
      );
      if (wrapRect.width <= 0 || blocks.length === 0) return;

      svg.setAttribute("viewBox", `0 0 ${wrapRect.width} ${wrapRect.height}`);

      const leftX = 6;
      const rightX = wrapRect.width - 6;

      let d = "";
      let prevX = leftX;
      let prevY = 0;

      blocks.forEach((block, index) => {
        const r = block.getBoundingClientRect();
        const side = block.dataset.rail === "right" ? "right" : "left";
        const x = side === "right" ? rightX : leftX;
        const topY = r.top - wrapRect.top;
        const bottomY = r.bottom - wrapRect.top;

        if (index === 0) {
          d += `M ${x} ${topY}`;
        } else {
          const span = topY - prevY;
          d += ` C ${prevX} ${prevY + span * 0.75}, ${x} ${topY - span * 0.75}, ${x} ${topY}`;
        }

        d += ` L ${x} ${bottomY}`;
        prevX = x;
        prevY = bottomY;
      });

      guide.setAttribute("d", d);
      ink.setAttribute("d", d);

      cardsRef.current = Array.from(
        container.querySelectorAll<HTMLElement>("[data-item-id]"),
      ).map((el) => ({
        el,
        y: el.getBoundingClientRect().top - wrapRect.top + 10,
      }));

      lengthRef.current = ink.getTotalLength();
      moveDot(smoothProgress.get());
    };
    const resizeObserver = new ResizeObserver(buildPath);
    resizeObserver.observe(container);

    buildPath();
    window.addEventListener("resize", buildPath);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", buildPath);
    };
  }, [moveDot, smoothProgress]);

  return (
    <div ref={wrapRef} className={styles.trackWrap} aria-hidden="true">
      <svg ref={svgRef} className={styles.svg}>
        <path ref={guideRef} className={styles.guide} />
        <motion.path
          ref={inkRef}
          className={styles.ink}
          style={{ pathLength: smoothProgress }}
        />
      </svg>
      <div ref={dotRef} className={styles.dot} />
    </div>
  );
}
