import { type RefObject, useEffect, useRef, useState } from "react";
import { whatsapp } from "./content";
import { SignBoard } from "./sign-board";
import { columns, ROWS, type Sign } from "./signs";

/** In the order of the page, each with the drawing that stands over its card. */
export const SECTIONS: { id: string; label: string; sign: Sign }[] = [
  { id: "o-que-faco", label: "O que eu faço", sign: "code" },
  { id: "sites", label: "Sites", sign: "screens" },
  { id: "projetos", label: "Projetos", sign: "play" },
  { id: "por-dentro", label: "O poder de um CRM", sign: "bars" },
  { id: "sobre", label: "Sobre mim", sign: "person" },
  { id: "trajetoria", label: "Trajetória", sign: "steps" },
  { id: "contato", label: "Contato", sign: "chat" },
];
/** Milliseconds it takes to leave: as long as in the styles. */
const LEAVE = 170;

/** The drawing of a line. Only the one of the card he is on moves. */
function Drawing({ sign, alive }: { sign: Sign; alive: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const board = new SignBoard(canvas.current!);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const height = canvas.current!.parentElement!.clientHeight;
    const box = { x: 0, y: 0, width: (height * columns(sign)) / ROWS, height };
    document.fonts.load('700 16px "JetBrains Mono"', "01").then(() => {
      if (!canvas.current) return;
      if (alive && !calm) board.show(sign, box);
      else board.still(sign, box);
    });
    return () => board.stop();
  }, [sign, alive]);
  return (
    <span className="drawing" aria-hidden="true">
      <canvas ref={canvas} />
    </span>
  );
}

/** The menu of a phone: a sheet that takes the place of the card. */
export function Menu({ root }: { root: RefObject<HTMLElement> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState(-1);

  useEffect(() => {
    const page = root.current!;
    const walk = (event: Event) => setHere(Math.round((event as CustomEvent<number>).detail * SECTIONS.length) - 1);
    page.addEventListener("walk", walk);
    // The page behind turns its cards with these: here they belong to the menu.
    const sheet = dialog.current!;
    const own = ["touchstart", "touchmove", "touchend", "wheel", "keydown"];
    const keep = (event: Event) => event.stopPropagation();
    own.forEach((type) => sheet.addEventListener(type, keep, { passive: true }));
    // Wide enough for the menu of a computer, this one has no button to close it with.
    const watch = new MutationObserver(() => page.dataset.mode === "wide" && sheet.open && sheet.close());
    watch.observe(page, { attributeFilter: ["data-mode"] });
    return () => {
      page.removeEventListener("walk", walk);
      own.forEach((type) => sheet.removeEventListener(type, keep));
      watch.disconnect();
    };
  }, [root]);

  // What plays behind has nobody to see it.
  useEffect(() => {
    root.current!.dispatchEvent(new CustomEvent("menu", { detail: open }));
  }, [open, root]);

  const show = () => {
    dialog.current!.showModal();
    setOpen(true);
  };
  const leave = () => {
    const sheet = dialog.current!;
    if (!sheet.open || sheet.dataset.leaving !== undefined) return;
    sheet.dataset.leaving = "";
    window.setTimeout(() => sheet.close(), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : LEAVE);
  };
  const closed = () => {
    delete dialog.current!.dataset.leaving;
    setOpen(false);
  };

  return (
    <>
      <button type="button" className="toggle" aria-haspopup="dialog" aria-expanded={open} aria-label="Abrir menu" onClick={show}>
        <span />
        <span />
        <span />
      </button>
      <dialog
        ref={dialog}
        className="menu"
        aria-label="Menu"
        onClose={closed}
        onCancel={(event) => {
          event.preventDefault();
          leave();
        }}
        onClick={(event) => event.target === event.currentTarget && leave()}
      >
        <button type="button" className="toggle" data-open="" aria-label="Fechar menu" onClick={leave}>
          <span />
          <span />
          <span />
        </button>
        <div className="panel">
          <nav aria-label="Seções">
            {SECTIONS.map(({ id, label, sign }, i) => (
              <a key={id} href={`#${id}`} aria-current={i === here || undefined} onClick={leave}>
                {label}
                {open && <Drawing sign={sign} alive={i === here} />}
              </a>
            ))}
          </nav>
          <a className="button solid" href={whatsapp} target="_blank" rel="noreferrer">
            Chamar no WhatsApp
          </a>
        </div>
      </dialog>
    </>
  );
}
