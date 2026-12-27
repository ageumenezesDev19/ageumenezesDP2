import { type RefObject, useEffect, useRef, useState } from "react";
import type { Project } from "./projects";
import { settledAt } from "./stops";

/** A phone either way, with or without motion. */
const PHONE = "(max-width: 1023px) and (max-aspect-ratio: 9/10), (min-width: 560px) and (max-height: 559px)";

/** A project's picture. Its video starts from that same picture, once the card is standing in front. */
export function Screen({ project, root }: { project: Project; root: RefObject<HTMLElement> }) {
  const { title, tall } = project;
  const [phone, setPhone] = useState(false);
  const { poster, video } = phone && tall ? tall : project;
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [front, setFront] = useState(false);
  const [wanted, setWanted] = useState(true);
  const [started, setStarted] = useState<string>();
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const page = root.current!;
    const card = box.current!.closest("[data-card]")!;
    const cards = [...page.querySelectorAll("[data-card]")];
    const stop = cards.indexOf(card) + 1;
    const staged = () => page.dataset.staged !== undefined;
    const walk = (event: Event) => setFront(settledAt((event as CustomEvent<number>).detail, stop, cards.length));
    // A plain page has no walk: there, being on screen is enough.
    const seen = new IntersectionObserver(([entry]) => staged() || setFront(entry.isIntersecting), { threshold: 0.4 });
    const menu = (event: Event) => setCovered((event as CustomEvent<boolean>).detail);
    page.addEventListener("walk", walk);
    page.addEventListener("menu", menu);
    seen.observe(box.current!);
    return () => {
      page.removeEventListener("walk", walk);
      page.removeEventListener("menu", menu);
      seen.disconnect();
    };
  }, [root]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setWanted(false);
    const query = window.matchMedia(PHONE);
    const measure = () => setPhone(query.matches);
    measure();
    query.addEventListener("change", measure);
    return () => query.removeEventListener("change", measure);
  }, []);

  useEffect(() => {
    const film = player.current;
    if (!film) return;
    if (!front || !wanted || covered) return film.pause();
    // React leaves `muted` out of the markup, and phones only start silent videos.
    film.muted = true;
    film.play().catch((error: DOMException) => error.name === "NotAllowedError" && setWanted(false));
  }, [front, wanted, covered, video]);

  return (
    <div className="view" data-tall={(phone && !!tall) || undefined}>
      <div className="screen" ref={box}>
        <img key={poster} src={poster} alt={`Tela do projeto ${title}`} width={phone && tall ? 1200 : 1280} height={phone && tall ? 1000 : 800} loading="lazy" />
        {video && (
          <button type="button" className="film" data-paused={!wanted || undefined} aria-label={wanted ? "Pausar vídeo" : "Assistir ao vídeo"} onClick={() => setWanted(!wanted)}>
            <video key={video} ref={player} data-started={started === video || undefined} src={video} loop muted playsInline preload="none" width={phone && tall ? 1080 : 1600} height={phone && tall ? 900 : 1000} onPlaying={() => setStarted(video)} />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={wanted ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" : "M8 4.6v14.8L20 12z"} />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
