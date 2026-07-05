import { useEffect } from "react";

/**
 * Global keyboard shortcut handler.
 * @param {Object} shortcuts - Map of key combos to handlers.
 *   Keys follow format: "ctrl+k", "meta+n", "escape"
 *
 * Example:
 *   useKeyboard({
 *     "ctrl+k": () => focusSearch(),
 *     "escape": () => closeModal(),
 *   });
 */
export function useKeyboard(shortcuts) {
  useEffect(() => {
    const handler = (e) => {
      const parts = [];
      if (e.ctrlKey || e.metaKey) parts.push("mod");
      if (e.shiftKey) parts.push("shift");
      if (e.altKey) parts.push("alt");
      parts.push(e.key.toLowerCase());

      const combo = parts.join("+");

      // Check if any registered shortcut matches
      for (const [key, fn] of Object.entries(shortcuts)) {
        const normalized = key.toLowerCase().replace("ctrl", "mod").replace("meta", "mod");
        if (combo === normalized) {
          e.preventDefault();
          fn();
          return;
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts]);
}
