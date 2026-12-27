import { useRef } from "react";
import { AreaArt } from "./Art";
import { areas } from "./content";
import { Reading } from "./Reading";
import { useWatched } from "./watched";

type Props = { open: number; onOpen: (area: number) => void };

/** Where there are no windows, the drawing goes with its text. */
function Picture({ area }: { area: number }) {
  const picture = useRef<HTMLDivElement>(null);
  return (
    <div className="picture" aria-hidden="true" ref={picture}>
      <AreaArt area={area} live={useWatched(picture)} />
    </div>
  );
}

/**
 * What he does, one service at a time. The windows of the opening land on the frames and stay
 * as the menu. Every service is in the page: only the styles hide the closed ones.
 */
export function Services({ open, onOpen }: Props) {
  return (
    <div className="services">
      {areas.map(({ id, title, lead, who, includes, examples }, i) => (
        <section className="service" key={id} data-on={i === open || undefined} aria-labelledby={`servico-${id}`}>
          <button type="button" className="pick" data-project={id} aria-pressed={i === open} onClick={() => onOpen(i)}>
            <span className="frame" data-frame="" aria-hidden="true" />
            <span className="label">{title}</span>
          </button>
          <div className="detail">
            <Reading className="told">
              <Picture area={i} />
              <h3 id={`servico-${id}`}>
                <span className="name">{title}</span> {lead}
              </h3>
              <p className="who">{who}</p>
              <dl>
                {includes.map(({ name, how }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{how}</dd>
                  </div>
                ))}
              </dl>
              <div className="proof">
                {examples.map(({ to, label, note, picture = to }) => (
                  <a key={to} href={`#${to}`} data-alone={examples.length === 1 || undefined}>
                    <img src={`/business/projetos/${picture}.webp`} alt="" width={1280} height={800} loading="lazy" decoding="async" />
                    <span>
                      <b>{label}</b>
                      {note && <small>{note}</small>}
                    </span>
                  </a>
                ))}
              </div>
            </Reading>
          </div>
        </section>
      ))}
    </div>
  );
}
