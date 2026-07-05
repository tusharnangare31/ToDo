import { useEffect } from "react";

export function useSEO({ title, description }) {
  useEffect(() => {
    // Update title
    const prevTitle = document.title;
    if (title) {
      document.title = `${title} | Tempo`;
    }

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    let prevDescription = "";
    if (metaDescription) {
      prevDescription = metaDescription.getAttribute("content");
      if (description) {
        metaDescription.setAttribute("content", description);
      }
    } else if (description) {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = description;
      document.head.appendChild(meta);
    }

    // Cleanup on unmount (optional, but good for SPA to revert if needed, though usually we just let the next route overwrite)
    return () => {
      document.title = prevTitle;
      if (metaDescription && prevDescription) {
        metaDescription.setAttribute("content", prevDescription);
      }
    };
  }, [title, description]);
}
