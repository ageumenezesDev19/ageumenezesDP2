import { type CSSProperties, useEffect, useRef, useState } from "react";
import { AreaArt } from "./Art";
import { about, areas, closing, crm, email, facts, linkedin, name, path, pitch, role, whatsapp } from "./content";
import { Logo } from "./Logo";
import { Menu } from "./Menu";
import { ProjectGallery } from "./ProjectGallery";
import { projects } from "./projects";
import { Reading } from "./Reading";
import { startStage } from "./stage";
import { System } from "./System";
import { toPath, triangles } from "./fractal";

const PHOTO_SIZES = "(min-width: 1024px) 45vw, 90vw";
const srcSet = (photo: string) => `/business/${photo}-560.webp 560w, /business/${photo}-1100.webp 1100w`;

function Photo({ photo, alt = "", eager = false }: { photo: string; alt?: string; eager?: boolean }) {
  return (
    <img
      src={`/business/${photo}-1100.webp`}
      srcSet={srcSet(photo)}
      sizes={PHOTO_SIZES}
      alt={alt}
      width={1100}
      height={1473}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** His picture inside a card, for the plain page. The wide stage has its own. */
const Cut = ({ photo }: { photo: string }) => (
  <div className="cut" data-cut="">
    <Photo photo={photo} />
    <canvas aria-hidden="true" />
  </div>
);

type AreaProps = { area: number; onArea: (area: number) => void };

function Hero({ area, onArea }: AreaProps) {
  return (
    <section className="hero" id="inicio" data-hero="" aria-label="Apresentação">
      <div className="intro">
        <h1>{name}</h1>
        <p className="role">{role}</p>
        <p className="pitch" aria-live="polite">
          {area < 0 ? pitch : areas[area].short}
        </p>
        <div className="actions">
          <a className="button solid" href={whatsapp} target="_blank" rel="noreferrer">
            Chamar no WhatsApp
          </a>
          <a className="button" href="#sites">
            Ver projetos
          </a>
        </div>
      </div>
      <ul className="chips" aria-label="Áreas em que trabalho">
        {areas.map(({ title }, i) => (
          <li key={title}>
            <button type="button" aria-pressed={area === i} onClick={() => onArea(i)}>
              {title}
            </button>
          </li>
        ))}
      </ul>
      <div className="slot" data-slot="">
        <Photo photo="ageu-smile" alt={`Retrato de ${name}, sorrindo`} eager />
      </div>
    </section>
  );
}

/** The windows of his cover: one per area, and the few lines that draw the triangle. */
function FloatingWindows({ area, onArea }: AreaProps) {
  const leaving = useRef(0);
  const enter = (next: number) => {
    window.clearTimeout(leaving.current);
    onArea(next);
  };
  const leave = () => {
    leaving.current = window.setTimeout(() => onArea(-1), 260);
  };
  return (
    <div className="windows" role="group" aria-label="Áreas em que trabalho">
      {areas.map(({ title }, i) => (
        <button
          key={title}
          type="button"
          className="window"
          data-window=""
          data-on={area === i || undefined}
          aria-pressed={area === i}
          onClick={() => enter(i)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && enter(i)}
          onPointerEnter={(event) => event.pointerType === "mouse" && enter(i)}
          onPointerLeave={(event) => event.pointerType === "mouse" && leave()}
        >
          <span className="title">{title}</span>
          <AreaArt area={i} />
        </button>
      ))}
      <div className="window code" data-window="" data-code="" aria-hidden="true">
        <span className="title">triangulo.ts</span>
        <pre>
          <i>{"// soma os dois de cima"}</i>
          {"\n"}
          <b>const</b> soma = (linha) ={">"}
          {"\n  linha."}
          <u>map</u>
          {"((n, i) =>\n    n ^ linha[i + 1]);"}
        </pre>
      </div>
      <svg className="net" data-net="" aria-hidden="true">
        {[...areas, null].map((_, i) => (
          <path key={i} data-line="" pathLength={1} />
        ))}
        {[...areas, null].map((_, i) => (
          <circle key={i} data-port="" r="3.4" />
        ))}
        <circle data-light="" r="4" />
      </svg>
    </div>
  );
}

type CardProps = { id: string; title: string; note?: React.ReactNode; className?: string; children: React.ReactNode };

function Card({ id, title, note, className = "", children }: CardProps) {
  const heading = <h2 id={`${id}-titulo`}>{title}</h2>;
  return (
    <section className={`card ${className}`} id={id} data-card="" aria-labelledby={`${id}-titulo`}>
      <div className="body">
        {note ? (
          <div className="head">
            {heading}
            <p className="note">{note}</p>
          </div>
        ) : (
          heading
        )}
        {children}
      </div>
    </section>
  );
}

const Path = () => (
  <ol className="path">
    {path.map(({ when, title, text, focus, skills }, i) => (
      <li key={when} style={{ "--i": i } as CSSProperties}>
        <svg viewBox="82 187 160 138" aria-hidden="true">
          <path d={toPath(triangles(i))} />
        </svg>
        <span className="when">{when}</span>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="stack">
          <h4>{focus}</h4>
          <ul>
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      </li>
    ))}
  </ol>
);

const systems = projects.filter((p) => p.group === "sistema");
const sites = projects.filter((p) => p.group === "site");
const CARDS = 7;
/** The stops of the deck, for the marks at the foot of a phone. */
const STOPS = [
  ["inicio", "Início"],
  ["o-que-faco", "O que eu faço"],
  ["sites", "Sites que já fiz"],
  ["projetos", "Projetos"],
  ["por-dentro", "O poder de um CRM"],
  ["sobre", "Sobre mim"],
  ["trajetoria", "Trajetória"],
  ["contato", "Contato"],
];

export function Business() {
  const root = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState(-1);
  useEffect(() => startStage(root.current!), []);
  const onArea = (next: number) => {
    setArea(next);
    root.current!.dispatchEvent(new CustomEvent("area", { detail: next }));
  };
  // A chosen area belongs to the opening: it lets go once the cards start to move.
  useEffect(() => {
    if (area < 0) return;
    const page = root.current!;
    const walk = (event: Event) => (event as CustomEvent<number>).detail > 0.02 && onArea(-1);
    page.addEventListener("walk", walk);
    return () => page.removeEventListener("walk", walk);
  }, [area]);

  return (
    <div className="biz" ref={root} data-opening="wait">
      <header className="bar">
        <a href="#inicio" className="home" aria-label={`${name}, início`}>
          <Logo />
        </a>
        <nav aria-label="Seções">
          <a href="#o-que-faco">O que eu faço</a>
          <a href="#sites">Sites</a>
          <a href="#projetos">Projetos</a>
          <a href="#sobre">Sobre mim</a>
          <a href="#contato">Contato</a>
        </nav>
        <a className="button small" href={whatsapp} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <Menu root={root} />
      </header>

      <main className="track" style={{ "--stops": CARDS + 1 } as CSSProperties}>
        <div className="stage" data-stage="">
          <canvas className="field back" data-back="" aria-hidden="true" />
          <Hero area={area} onArea={onArea} />
          <FloatingWindows area={area} onArea={onArea} />

          <Card id="o-que-faco" title="O que eu faço">
            <Cut photo="ageu-light" />
            <dl className="skills">
              {areas.map(({ title, brief, tools }, i) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd className="frame" data-frame="" aria-hidden="true">
                    <AreaArt area={i} />
                  </dd>
                  <dd>{brief}</dd>
                  <dd className="tools">{tools}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card id="sites" title="Exemplos de sites que já fiz">
            <ProjectGallery projects={sites} root={root} />
          </Card>

          <Card id="projetos" title="Alguns projetos que mantenho até hoje">
            <ProjectGallery projects={systems} root={root} />
          </Card>

          <Card
            id="por-dentro"
            title="O poder de um CRM"
            note={
              <>
                <b lang="en">{crm.name}</b>
                {crm.meaning}
              </>
            }
          >
            <System />
          </Card>

          <Card id="sobre" title="Sobre mim" className="after">
            <Cut photo="ageu-mono" />
            <Reading>
              {about.map((text) => (
                <p key={text}>{text}</p>
              ))}
              <dl className="facts">
                {facts.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <a className="link" href={linkedin} target="_blank" rel="noreferrer">
                Ver meu LinkedIn
              </a>
            </Reading>
          </Card>

          <Card id="trajetoria" title="Trajetória">
            <Path />
          </Card>

          <Card id="contato" title="Me conta o que você precisa" className="closing">
            <p className="promise">{closing}</p>
            <a className="button solid" href={whatsapp} target="_blank" rel="noreferrer">
              Chamar no WhatsApp
            </a>
            <a className="link" href={`mailto:${email}`}>
              {email}
            </a>
            <Cut photo="ageu-smile" />
          </Card>

          <div className="portraits" aria-hidden="true">
            {["smile", "light", "mono"].map((face) => (
              <div key={face} className="portrait" {...{ [`data-photo-${face}`]: "" }}>
                <Photo photo={`ageu-${face}`} eager={face === "smile"} />
              </div>
            ))}
            <canvas className="portrait" data-digits="" />
            <canvas className="sign" data-sign="" />
          </div>
          <canvas className="field front" data-front="" aria-hidden="true" />
          <nav className="pager" data-pager="" aria-label="Cartões">
            {STOPS.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-label={label} />
            ))}
          </nav>
          <div className="ring" data-ring="" aria-hidden="true" />
        </div>
      </main>
    </div>
  );
}
