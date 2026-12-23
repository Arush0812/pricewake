"use client";
import { useRef, useEffect } from "react";
export default function ProductScene({ model }) {
  const canvas = useRef(null);
  useEffect(() => {
    let disposed = false,
      cleanup;
    const el = canvas.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mount = async () => {
      cleanup?.();
      el.style.opacity = "0";
      if (motion.matches) return;
      try {
        const { renderProduct } = await import("@/lib/models");
        if (!disposed && !motion.matches) cleanup = renderProduct(el, model);
      } catch {
        /* The pre-rendered view remains visible without WebGL. */
      }
    };
    mount();
    motion.addEventListener("change", mount);
    return () => {
      disposed = true;
      cleanup?.();
      motion.removeEventListener("change", mount);
    };
  }, [model]);
  return (
    <div className="showroom" aria-hidden="true">
      <div className="orbit" />
      <div
        className="sculpture"
        style={{ backgroundImage: "url(/models/" + model + ".png)" }}
      >
        <canvas ref={canvas} width="512" height="512" />
      </div>
    </div>
  );
}
