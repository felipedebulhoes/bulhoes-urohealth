import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { restoreConsent, watchConsentFromOtherTabs } from "./lib/consent";
import { captureVisitOrigin, initDoctoraliaOriginLinks } from "./lib/tracking";
import { capturePrerenderSnapshot } from "./lib/prerenderSnapshot";

restoreConsent();
watchConsentFromOtherTabs();

// Origem da visita só na memória da página (sem cookie); ver lib/tracking.ts.
captureVisitOrigin();
initDoctoraliaOriginLinks();

const root = document.getElementById("root")!;
capturePrerenderSnapshot(root);
createRoot(root).render(<App />);
