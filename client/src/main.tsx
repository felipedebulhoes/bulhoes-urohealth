import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { captureVisitOrigin, initDoctoraliaOriginLinks } from "./lib/tracking";

// Origem da visita só na memória da página (sem cookie); ver lib/tracking.ts.
captureVisitOrigin();
initDoctoraliaOriginLinks();

createRoot(document.getElementById("root")!).render(<App />);
