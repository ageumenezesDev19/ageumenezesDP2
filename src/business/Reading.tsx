import { type ReactNode, useEffect, useRef } from "react";

/** A text that scrolls inside its card when it does not fit, and says so. */
export function Reading({ children, className = "prose" }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [box, el] = [frame.current!, text.current!];
    const look = () => {
      box.toggleAttribute("data-above", el.scrollTop > 4);
      box.toggleAttribute("data-below", el.scrollHeight - el.clientHeight - el.scrollTop > 4);
      if (el.scrollTop > 4) box.removeAttribute("data-fresh");
    };
    const sizes = new ResizeObserver(look);
    for (const node of [el, ...el.children]) sizes.observe(node);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      sizes.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, []);

  const on = () => {
    const el = text.current!;
    el.scrollBy({ top: el.clientHeight * 0.75, behavior: "smooth" });
  };

  return (
    <div className="reading" data-fresh="" ref={frame}>
      <div className={className} ref={text}>
        {children}
      </div>
      <button type="button" className="more" aria-label="Ver o resto do texto" onClick={on}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 7.5l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}
