import { useMemo } from "react";
import { Apps } from "./art/Apps";
import { Links } from "./art/Links";
import { Panel } from "./art/Panel";
import { Reader } from "./art/Reader";
import { Site } from "./art/Site";
import { Table } from "./art/Table";
import { Play } from "./play";

/** Small drawings of what he builds, one per service, and how long each takes to do its work, in seconds. */
const ART = [
  { Drawing: Site, span: 7.6 },
  { Drawing: Panel, span: 6.6 },
  { Drawing: Apps, span: 7 },
  { Drawing: Links, span: 6.6 },
  { Drawing: Table, span: 7 },
  { Drawing: Reader, span: 7.8 },
];
/** Seconds between being picked and getting to work. */
const SETTLE = 0.3;
/** How long a window works before it is done, from the moment it is picked. */
export const turnOf = (area: number) => SETTLE + ART[area].span;

/** While `live`, it works over and over; the rest of the time it is a still drawing. */
export function AreaArt({ area, live = false }: { area: number; live?: boolean }) {
  const { Drawing, span } = ART[area];
  // A new clock each time it goes back to work.
  const scene = useMemo(() => ({ at: 0, live, span, settle: SETTLE, clock: {} }), [live, span]);
  return (
    <svg className="art" viewBox="0 0 160 92" aria-hidden="true">
      <Play.Provider value={scene}>
        <Drawing />
      </Play.Provider>
    </svg>
  );
}
