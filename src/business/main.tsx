import { createRoot, hydrateRoot } from "react-dom/client";
import { inject } from "@vercel/analytics";
import { Business } from "./Business";
import "./business.css";

inject();

const container = document.getElementById("root")!;
// The build writes the page into the HTML; the dev server serves it empty.
if (container.childElementCount) hydrateRoot(container, <Business />);
else createRoot(container).render(<Business />);
