// Guarda o HTML pré-renderizado que o servidor entregou, antes de o React assumir a página.
// Se algum pedaço do código falhar ao carregar (rede, robô do Google, versão nova no ar),
// a página continua mostrando esse texto em vez de uma tela de erro.

type Snapshot = { path: string; html: string };

let snapshot: Snapshot | null = null;

export function capturePrerenderSnapshot(root: HTMLElement) {
  const copy = root.cloneNode(true) as HTMLElement;
  copy.querySelector(".initial-page-loader")?.remove();
  // As animações de entrada começam invisíveis; sem o código delas, o texto ficaria escondido.
  copy.querySelectorAll<HTMLElement>("[style]").forEach(element => {
    element.style.removeProperty("opacity");
    element.style.removeProperty("transform");
  });
  const html = copy.innerHTML.trim();
  if (!/<h1[\s>]/.test(html)) return;
  snapshot = { path: window.location.pathname, html };
}

export function getPrerenderSnapshot(): string | null {
  if (!snapshot || snapshot.path !== window.location.pathname) return null;
  return snapshot.html;
}

const BOT_PATTERN = /bot|crawl|spider|slurp|Google-InspectionTool|Lighthouse/i;
const RELOAD_FLAG = "chunk-reload-tentado";

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(message);
}

// Para visitantes (não robôs): recarrega uma única vez quando um pedaço do código sumiu,
// o que acontece logo depois de uma versão nova ir ao ar.
export function reloadOnceForChunkError(error: unknown): boolean {
  if (!isChunkLoadError(error) || BOT_PATTERN.test(navigator.userAgent)) return false;
  try {
    if (sessionStorage.getItem(RELOAD_FLAG)) return false;
    sessionStorage.setItem(RELOAD_FLAG, "1");
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
