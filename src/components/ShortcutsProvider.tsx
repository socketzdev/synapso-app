"use client";

import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { KeyboardShortcutsModal } from "./keyboard-shortcuts-modal";
import SearchModal from "./SearchModal";
import { useShortcutsStore } from "@/hooks/use-shortcuts-store";
import { TaskDialog } from "@/features/tasks/components/task-dialog";
import { useSpaces } from "@/hooks/use-spaces";

export function ShortcutsProvider({ children }: { children: React.ReactNode }) {
  useKeyboardShortcuts();
  
  const { 
    isSearchOpen, 
    setSearchOpen, 
    isTaskCreateOpen, 
    setTaskCreateOpen 
  } = useShortcutsStore();

  const { spaces } = useSpaces();
  const defaultListId = spaces[0]?.lists[0]?._id;

  return (
    <>
      <KeyboardShortcutsModal />
      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setSearchOpen(false)} 
      />
      {isTaskCreateOpen && defaultListId && (
        <TaskDialog
          open={isTaskCreateOpen}
          onOpenChange={setTaskCreateOpen}
          mode="create"
          listId={defaultListId} 
        />
      )}
      {children}
    </>
  );
}
