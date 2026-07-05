/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 3500) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
    return id;
  }, []);

  const success = useCallback((msg) => addToast(msg, "success"), [addToast]);
  const error = useCallback((msg) => addToast(msg, "error", 5000), [addToast]);
  const info = useCallback((msg) => addToast(msg, "info"), [addToast]);
  const warn = useCallback((msg) => addToast(msg, "warn", 4000), [addToast]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ success, error, info, warn, dismiss }}>
      {children}

      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={[
              "pointer-events-auto rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-xl",
              "animate-slide-in cursor-pointer transition-all hover:scale-[1.02]",
              t.type === "success"
                ? "bg-emerald-500/15 border-emerald-500/25 text-emerald-200"
                : t.type === "error"
                ? "bg-red-500/15 border-red-500/25 text-red-200"
                : t.type === "warn"
                ? "bg-yellow-500/15 border-yellow-500/25 text-yellow-200"
                : "bg-white/10 border-white/15 text-white",
            ].join(" ")}
            onClick={() => dismiss(t.id)}
          >
            <div className="flex items-center gap-2">
              <span>
                {t.type === "success"
                  ? "✅"
                  : t.type === "error"
                  ? "❌"
                  : t.type === "warn"
                  ? "⚠️"
                  : "ℹ️"}
              </span>
              <span>{t.message}</span>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
