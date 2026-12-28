import { type RefObject, useEffect, useState } from "react";

/** Whether the picture is in sight, so nothing moves behind the other cards. */
export function useWatched(picture: RefObject<HTMLElement | null>) {
  const [watched, setWatched] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const card = picture.current!.closest("[data-card]");
    const page = picture.current!.closest(".biz");
    let near = false;
    const look = () => setWatched(near && (!page?.hasAttribute("data-staged") || !!card?.hasAttribute("data-open")));
    const sight = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      look();
    });
    const turns = new MutationObserver(look);
    sight.observe(picture.current!);
    if (card) turns.observe(card, { attributes: true, attributeFilter: ["data-open"] });
    return () => {
      sight.disconnect();
      turns.disconnect();
    };
  }, [picture]);
  return watched;
}
