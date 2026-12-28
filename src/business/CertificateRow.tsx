import { useEffect, useRef, useState } from "react";
import { type Certificate, certificates } from "./certificates";
import { holdPage, keepInput } from "./sheet-input";
import { useWatched } from "./watched";

/** Milliseconds each one stays on a phone, where they come one at a time. */
const STAY = 2400;
/** Milliseconds the large one takes to leave: as long as in the styles. */
const LEAVE = 170;
const picture = (id: string) => `/business/certificados/${id}.webp`;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Beside the title: a row that goes by on a computer, one at a time on a phone. A tap opens the certificate. */
export function CertificateRow() {
  const box = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const live = useWatched(box);
  const [now, setNow] = useState(0);
  const [held, setHeld] = useState(false);
  const [open, setOpen] = useState<Certificate | null>(null);
  const moving = live && !held && !open;

  useEffect(() => {
    if (!moving || calm()) return;
    const timer = window.setInterval(() => setNow((i) => (i + 1) % certificates.length), STAY);
    return () => window.clearInterval(timer);
  }, [moving]);
  useEffect(() => {
    const undo = [keepInput(dialog.current!), holdPage(dialog.current!)];
    return () => undo.forEach((give) => give());
  }, []);
  useEffect(() => {
    if (open && !dialog.current!.open) dialog.current!.showModal();
  }, [open]);

  const leave = () => {
    const sheet = dialog.current!;
    if (!sheet.open || sheet.dataset.leaving !== undefined) return;
    sheet.dataset.leaving = "";
    window.setTimeout(() => sheet.close(), calm() ? 0 : LEAVE);
  };
  const closed = () => {
    delete dialog.current!.dataset.leaving;
    setOpen(null);
  };
  const last = (now - 1 + certificates.length) % certificates.length;

  return (
    <>
      <div
        className="certs"
        role="group"
        aria-label="Certificados"
        data-moving={moving || undefined}
        ref={box}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => {
          setHeld(false);
          // The browser scrolls the row to show the one with the focus.
          box.current!.scrollLeft = 0;
        }}
      >
        <ul>
          {/* Twice, so the row has no end: the second time only for the eyes. */}
          {[...certificates, ...certificates].map((certificate, i) => {
            const again = i >= certificates.length;
            const { id, name, school } = certificate;
            return (
              <li key={i} data-again={again || undefined} data-now={i === now || undefined} data-gone={i === last || undefined} aria-hidden={again || undefined}>
                <button type="button" tabIndex={again ? -1 : undefined} aria-label={`Ver certificado: ${name}, ${school}`} onClick={() => setOpen(certificate)}>
                  <img src={picture(`${id}-mini`)} alt="" width={310} height={220} loading="lazy" decoding="async" />
                  <span>
                    <b>{name}</b>
                    <small>{school}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <dialog
        ref={dialog}
        className="certificate"
        aria-label={open ? `Certificado: ${open.name}, ${open.school}` : "Certificado"}
        onClose={closed}
        onCancel={(event) => {
          event.preventDefault();
          leave();
        }}
        onClick={(event) => event.target === event.currentTarget && leave()}
      >
        {open && (
          <figure data-upright={open.upright}>
            <img src={picture(open.id)} alt={`Certificado de ${open.name}, ${open.school}`} width={open.upright ? 990 : 1400} height={open.upright ? 1400 : 990} />
            <figcaption>
              <p>
                <b>{open.name}</b>
                {open.school}
              </p>
              <a className="check" href={open.check} target="_blank" rel="noreferrer">
                Conferir {open.school === "EF SET" ? "no" : "na"} {open.school}
              </a>
              <button type="button" className="shut" aria-label="Fechar certificado" onClick={leave}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
