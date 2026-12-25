import { type CSSProperties, type MouseEvent, useState } from "react";
import { Board } from "./Board";
import { REST, view } from "./camera";
import { layers } from "./content";

const camera = (part: number, step: number) => {
  const far = view(part, step, false);
  const near = view(part, step, true);
  return { "--x": far.x, "--y": far.y, "--near-x": near.x, "--near-y": near.y, "--near-z": REST / near.width } as CSSProperties;
};

/** The client's system as a board: a camera walks over it while the text tells each step. */
export function System() {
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
      <div className="scene" aria-hidden="true" onClick={tap}>
        <Board part={part} step={step} style={camera(part, step)} />
      </div>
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
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                <i />
                <span>{text}</span>
              </button>
            </li>
          ))}
        </ol>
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
