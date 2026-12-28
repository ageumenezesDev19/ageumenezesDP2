import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import { Board } from "./Board";
import { REST, view } from "./camera";
import { layers, sample } from "./content";
import { PhoneBoard } from "./phone/PhoneBoard";
import { useWatched } from "./watched";

const camera = (part: number, step: number) => {
  const far = view(part, step, false);
  const near = view(part, step, true);
  return { "--x": far.x, "--y": far.y, "--near-x": near.x, "--near-y": near.y, "--near-z": REST / near.width } as CSSProperties;
};

/** Any window that stands up, and a phone on its side, gets the drawings made for a phone. */
const UPRIGHT = "(max-aspect-ratio: 1249/1000), (max-width: 599px), (max-height: 559px)";

/** The client's system as a board: a camera walks over it while the text tells each step. */
export function System() {
  const picture = useRef<HTMLDivElement>(null);
  const live = useWatched(picture);
  const [upright, setUpright] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(UPRIGHT);
    const measure = () => setUpright(query.matches);
    measure();
    query.addEventListener("change", measure);
    return () => query.removeEventListener("change", measure);
  }, []);
  const [part, setPart] = useState(0);
  const [step, setStep] = useState(0);
  const [fresh, setFresh] = useState(true);
  const [travel, setTravel] = useState(false);
  const { lead, steps, calls } = layers[part];
  const last = steps.length - 1;

  const go = (nextStep: number, nextPart = part) => {
    setFresh(false);
    setTravel(nextPart !== part);
    setPart(nextPart);
    setStep(nextStep);
  };
  const next = () => (step < last ? go(step + 1) : go(0, (part + 1) % layers.length));
  const back = () => (step ? go(step - 1) : go(last, (part - 1 + layers.length) % layers.length));
  const tap = (event: MouseEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX - box.left > box.width / 3) next();
    else back();
  };

  return (
    <div className="system" data-fresh={fresh || undefined} data-travel={travel || undefined}>
      <div className="scene" data-upright={upright || undefined} aria-hidden="true" onClick={tap} ref={picture}>
        {upright ? <PhoneBoard part={part} step={step} live={live} travel={travel} /> : <Board part={part} step={step} live={live} style={camera(part, step)} />}
      </div>
      <p className="sample">{sample}</p>
      <div className="layers">
        {layers.map(({ title }, i) => (
          <button key={title} type="button" aria-pressed={i === part} onClick={() => go(0, i)}>
            {title}
          </button>
        ))}
      </div>
      <div className="story">
        <h3>{lead}</h3>
        <p className="hint">Clique nas etapas para ver cada uma na tela</p>
        <ol className="steps">
          {steps.map((text, i) => (
            <li key={text} data-done={i < step || undefined}>
              <button type="button" aria-label={text} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                <i />
                <span>{text}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* One step at a time: the room of the longest one, so nothing moves from one to the next. */}
        <div className="room" aria-hidden="true">
          {steps.map((text) => (
            <span key={text}>{text}</span>
          ))}
        </div>
        <button type="button" className="next" onClick={next}>
          {calls[step] ?? (layers[part + 1] ? `Ir para ${layers[part + 1].title}` : `Voltar para ${layers[0].title}`)}
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7.5 4l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
