import { Component } from "react";

const WA = "https://wa.me/573026761510";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Evita exponer detalles internos en pantalla ante un fallo inesperado
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#F9F5EE] px-6 py-16 text-center text-[#231610]">
          <div className="max-w-md border border-[#C68635]/50 bg-[#F2EAE0] p-8 shadow-lg">
            <h1 className="serif text-4xl font-semibold">Antojo Valluno</h1>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#231610]/80">
              Ocurrió un problema inesperado al mostrar la página. Puedes recargarla o escribirnos directo por WhatsApp para tomar tu pedido.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="border border-[#231610] px-5 py-3 text-sm font-medium transition-colors hover:bg-[#231610] hover:text-[#F9F5EE]"
              >
                Recargar página
              </button>
              <a
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#466041] px-5 py-3 text-sm font-semibold text-white"
              >
                Pedir por WhatsApp
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
