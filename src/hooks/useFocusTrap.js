import { useEffect, useRef } from "react";

/**
 * Traps focus within the specified ref element when isActive is true.
 * @param {boolean} isActive
 * @returns {React.RefObject}
 */
export function useFocusTrap(isActive) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    const el = ref.current;
    if (!el) return;

    const focusableEls = el.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input[type="text"], input[type="radio"], input[type="checkbox"], input[type="date"], input[type="time"], select, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableEls.length === 0) return;

    const firstFocusableEl = focusableEls[0];
    const lastFocusableEl = focusableEls[focusableEls.length - 1];

    // Auto focus first element
    firstFocusableEl.focus();

    const handleKeyDown = (e) => {
      const isTabPressed = e.key === "Tab" || e.keyCode === 9;

      if (!isTabPressed) return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusableEl) {
          lastFocusableEl.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusableEl) {
          firstFocusableEl.focus();
          e.preventDefault();
        }
      }
    };

    el.addEventListener("keydown", handleKeyDown);
    return () => {
      el.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActive]);

  return ref;
}
