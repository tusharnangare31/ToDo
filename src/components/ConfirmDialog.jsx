import React from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useKeyboard } from "../hooks/useKeyboard";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  onConfirm,
  onCancel,
  isDanger = false,
  showInput = false,
  inputValue = "",
  onInputChange,
  inputPlaceholder = "Reason...",
}) {
  const trapRef = useFocusTrap(isOpen);

  useKeyboard({
    escape: () => {
      if (isOpen && onCancel) onCancel();
    },
  });

  if (!isOpen) return null;

  return (
    <div className="confirm-overlay">
      <div className="confirm-card" ref={trapRef}>
        <h3 className="text-xl font-bold tracking-tight text-white mb-2">{title}</h3>
        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          {message}
        </p>

        {showInput && (
          <div className="mb-6">
            <input
              type="text"
              className="input w-full"
              placeholder={inputPlaceholder}
              value={inputValue}
              onChange={(e) => onInputChange && onInputChange(e.target.value)}
              autoFocus
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-3 mt-6">
          <button className="btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            className={isDanger ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
            disabled={showInput && !inputValue.trim()}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
