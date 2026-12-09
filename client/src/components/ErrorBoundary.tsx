import { cn } from "@/lib/utils";
import { getPrerenderSnapshot, reloadOnceForChunkError } from "@/lib/prerenderSnapshot";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    reloadOnceForChunkError(error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    // Mostra o texto pré-renderizado da página, se houver, em vez da tela de erro.
    const snapshot = getPrerenderSnapshot();
    if (snapshot) {
      return <div data-prerender-fallback dangerouslySetInnerHTML={{ __html: snapshot }} />;
    }

    return (
      <div className="flex items-center justify-center min-h-screen p-8 bg-background">
        <div className="flex flex-col items-center w-full max-w-2xl p-8 text-center">
          <AlertTriangle size={48} className="text-destructive mb-6 flex-shrink-0" />
          <h1 className="text-xl mb-4">Não foi possível carregar esta página.</h1>
          <p className="text-muted-foreground mb-6">
            Verifique a conexão e tente de novo. Se preferir, volte ao início do site.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => window.location.reload()}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg",
                "bg-primary text-primary-foreground",
                "hover:opacity-90 cursor-pointer"
              )}
            >
              <RotateCcw size={16} />
              Recarregar
            </button>
            <a href="/" className="px-4 py-2 rounded-lg border border-border hover:opacity-90">
              Início
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
