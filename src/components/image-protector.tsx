"use client";

import { useEffect } from "react";

/**
 * Componente para bloquear interações indesejadas com imagens em todo o app.
 * Bloqueia: Botão direito (context menu) e Arrastar (drag).
 */
export function ImageProtector() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Bloqueia apenas se o alvo for uma imagem
      if ((e.target as HTMLElement).tagName === "IMG") {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      // Bloqueia o arraste de imagens
      if ((e.target as HTMLElement).tagName === "IMG") {
        e.preventDefault();
      }
    };

    // Adiciona os listeners ao documento
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      // Limpeza ao desmontar
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  return null; // Este componente não renderiza nada visualmente
}
