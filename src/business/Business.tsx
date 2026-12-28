import { type CSSProperties, useEffect, useRef, useState } from "react";
import { AreaArt } from "./Art";
import { about, areas, closing, crm, email, facts, github, invite, linkedin, name, path, pitch, role, triangle, whatsapp } from "./content";
import { CertificateRow } from "./CertificateRow";
import { Logo } from "./Logo";
import { Menu } from "./Menu";
import { ProjectGallery } from "./ProjectGallery";
import { projects } from "./projects";
import { Reading } from "./Reading";
import { Services } from "./Services";
import { startStage } from "./stage";
import { System } from "./System";
import { useWork } from "./work";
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
type HeroProps = AreaProps & { onCode: boolean };
type WindowsProps = AreaProps & { service: number; setOnCode: (on: boolean) => void; onPick: (area: number) => void };

/** Letters that fit on the opening at full size. */
const LONG = 130;

function Hero({ area, onArea, onCode }: HeroProps) {
  const sentence = area >= 0 ? areas[area].short : onCode ? triangle : pitch;
  return (
    <section className="hero" id="inicio" data-hero="" aria-label="Apresentação">
      <div className="intro">
        <h1>{name}</h1>
        <p className="role">{role}</p>
        <p className="pitch" aria-live="polite" data-long={sentence.length > LONG || undefined}>
          {sentence}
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

/** The lines of triangulo.ts, and how many letters each has. */
const CODE: [number, React.ReactNode][] = [
  [22, <i>{"// função do triângulo"}</i>],
  [
    23,
    <>
      <b>const</b> soma = (linha) ={">"}
    </>,
  ],
  [
    21,
    <>
      {"  linha."}
      <u>map</u>
      {"((n, i) =>"}
    </>,
  ],
  [22, "    n ^ linha[i + 1]);"],
];

/** The windows of his cover: one per area, and the few lines that draw the triangle. */
function FloatingWindows({ area, onArea, service, setOnCode, onPick }: WindowsProps) {
  const group = useRef<HTMLDivElement>(null);
  const working = useWork(group, area, service);
  const leaving = useRef(0);
  const enter = (next: number) => {
    window.clearTimeout(leaving.current);
    onArea(next);
  };
  const leave = () => {
    leaving.current = window.setTimeout(() => onArea(-1), 260);
  };
  return (
    <div className="windows" role="group" aria-label="Áreas em que trabalho" ref={group}>
      {areas.map(({ title }, i) => (
        <button
          key={title}
          type="button"
          className="window"
          data-window=""
          data-on={area === i || undefined}
          aria-pressed={area === i}
          onClick={() => onPick(i)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && enter(i)}
          onPointerEnter={(event) => event.pointerType === "mouse" && enter(i)}
          onPointerLeave={(event) => event.pointerType === "mouse" && leave()}
        >
          <span className="title">{title}</span>
          <AreaArt area={i} live={working === i} />
        </button>
      ))}
      <div
        className="window code"
        data-window=""
        data-code=""
        data-writing={working === areas.length || undefined}
        aria-hidden="true"
        onPointerEnter={(event) => setOnCode(event.pointerType === "mouse")}
        onPointerLeave={() => setOnCode(false)}
      >
        <span className="title">triangulo.ts</span>
        <pre>
          {CODE.map(([letters, line], i) => (
            <span key={letters} className="line" style={{ "--i": i, "--letters": letters } as CSSProperties}>
              <span>{line}</span>
            </span>
          ))}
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

type CardProps = { id: string; title: string; note?: React.ReactNode; /** Shares the line of the title. */ beside?: React.ReactNode; className?: string; children: React.ReactNode };

function Card({ id, title, note, beside, className = "", children }: CardProps) {
  const heading = <h2 id={`${id}-titulo`}>{title}</h2>;
  return (
    <section className={`card ${className}`} id={id} data-card="" aria-labelledby={`${id}-titulo`}>
      <div className="body">
        {note ? (
          <div className="head">
            {heading}
            <p className="note">{note}</p>
          </div>
        ) : beside ? (
          <div className="topline">
            {heading}
            {beside}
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
  const [onCode, setOnCode] = useState(false);
  /** Past the opening, the mark is only the way back to it. */
  const away = useRef(false);
  /** The service open in the card: the one last tapped on the opening, or named in the address. */
  const [service, setService] = useState(0);
  useEffect(() => {
    const page = root.current!;
    const pick = (event: Event) => {
      const wanted = areas.findIndex(({ id }) => id === (event as CustomEvent<string>).detail);
      if (wanted >= 0) setService(wanted);
    };
    page.addEventListener("project", pick);
    const stop = startStage(page);
    return () => {
      page.removeEventListener("project", pick);
      stop();
    };
  }, []);
  const onArea = (next: number) => {
    setArea(next);
    if (next >= 0) setOnCode(false);
    root.current!.dispatchEvent(new CustomEvent("area", { detail: next }));
  };
  /** A computer already told what the window is about when the pointer got there: a click goes to its service. */
  const onPick = (next: number) => {
    onArea(next);
    setService(next);
    if (root.current!.dataset.mode === "wide") root.current!.dispatchEvent(new CustomEvent("go", { detail: areas[next].id }));
  };
  /** Where there is no pointer to rest on the mark, a tap tells about it and the next one takes it back. */
  const onMark = () => {
    const page = root.current!;
    if (away.current || (page.dataset.mode === "wide" && matchMedia("(hover: hover)").matches)) return;
    onArea(-1);
    setOnCode(!onCode);
    if (!onCode) page.dispatchEvent(new Event("recount"));
  };
  // What was chosen belongs to the opening: it lets go once the cards start to move.
  useEffect(() => {
    const page = root.current!;
    const walk = (event: Event) => {
      away.current = (event as CustomEvent<number>).detail > 0.02;
      if (!away.current) return;
      if (area >= 0) onArea(-1);
      if (onCode) setOnCode(false);
    };
    page.addEventListener("walk", walk);
    return () => page.removeEventListener("walk", walk);
  }, [area, onCode]);

  return (
    <div className="biz" ref={root} data-opening="wait">
      <header className="bar">
        <a
          href="#inicio"
          className="home"
          aria-label={`${name}, início`}
          // Only the wide opening has room for the sentence about the fractal.
          onPointerEnter={(event) => event.pointerType === "mouse" && root.current!.dataset.mode === "wide" && setOnCode(true)}
          onPointerLeave={(event) => event.pointerType === "mouse" && setOnCode(false)}
          onClick={onMark}
        >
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
          <Hero area={area} onArea={onArea} onCode={onCode} />
          <FloatingWindows area={area} onArea={onArea} service={service} setOnCode={setOnCode} onPick={onPick} />

          <Card id="o-que-faco" title="O que eu faço">
            <Cut photo="ageu-light" />
            <Services open={service} onOpen={setService} />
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
              <p className="profiles">
                <a className="link" href={linkedin} target="_blank" rel="noreferrer">
                  Ver meu LinkedIn
                </a>
                <a className="link" href={github} target="_blank" rel="noreferrer">
                  Ver meu GitHub
                </a>
              </p>
            </Reading>
          </Card>

          <Card id="trajetoria" title="Trajetória" beside={<CertificateRow />}>
            <Path />
          </Card>

          <Card id="contato" title="Me conta o que você precisa" className="closing">
            <p className="promise">{closing}</p>
            <p className="invite">{invite}</p>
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
