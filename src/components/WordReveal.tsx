import { Fragment, useEffect, useRef, type ElementType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Judul muncul per kata saat masuk layar (GSAP + ScrollTrigger). */
type Props = {
  as?: ElementType;
  className?: string;
  children: string;
  stagger?: number;
  shine?: boolean;
  shineColor?: boolean;
};

export function WordReveal({ as: Tag = "h2", className, children, stagger = 0.07 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = children.split(/\s+/).filter(Boolean);

  // useEffect (bukan layout effect): baru jalan setelah hidrasi, jadi aman untuk SSR.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".wr-inner"), {
        yPercent: 115,
        duration: 0.7,
        ease: "power3.out",
        stagger,
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [children, stagger]);

  return (
    <Tag ref={ref} className={`wr ${className ?? ""}`} aria-label={children}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="wr-word" aria-hidden="true">
            <span className="wr-inner">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
