import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useShortcutsStore } from "./use-shortcuts-store";
import { useAskAIStore } from "@/features/brain/hooks/use-ask-ai-store";

export const useKeyboardShortcuts = () => {
  const router = useRouter();
  const { toggleHelp, toggleSearch, toggleTaskCreate, closeAll } = useShortcutsStore();
  const { toggle: toggleAI } = useAskAIStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore shortcuts if the user is typing in an input
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const isCmdOrCtrl = isMac ? event.metaKey : event.ctrlKey;

      // Global Esc
      if (event.key === "Escape") {
        closeAll();
        return;
      }

      // Help Modal (?)
      if (event.key === "?" && event.shiftKey) {
        event.preventDefault();
        toggleHelp();
      }

      // Search (Ctrl/Cmd + K)
      if (isCmdOrCtrl && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleSearch();
      }

      // AI Sidebar (Alt + K)
      if (event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleAI();
      }

      // Sidebar Toggle (Ctrl/Cmd + \)
      if (isCmdOrCtrl && event.key === "\\") {
        event.preventDefault();
        // Assuming there is a sidebar toggle global logic, 
        // if not we can add it later.
      }

      // Create Task (T)
      if (event.key.toLowerCase() === "t" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        toggleTaskCreate();
      }

      // Navigation
      if (!isCmdOrCtrl && !event.altKey) {
        switch (event.key.toLowerCase()) {
          case "h":
            router.push("/");
            break;
          case "i":
            router.push("/dashboard");
            break;
          case "d":
            router.push("/dashboard");
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleHelp, toggleSearch, toggleTaskCreate, toggleAI, closeAll, router]);
};
