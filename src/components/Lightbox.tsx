"use client";

import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";

/* Fullscreen photo viewer: pinch / scroll to zoom, drag to pan in every
 * direction (up, down, left, right), double-tap to toggle zoom.
 * The owner asked for this so customers can inspect each product photo. */

export default function Lightbox({
  src,
  alt,
  lang = "en",
  onClose,
}: {
  src: string;
  alt: string;
  lang?: Lang;
  onClose: () => void;
}) {
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = useRef(0);
  const pinchScale = useRef(1);
  const dragStart = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const stateRef = useRef({ scale: 1, tx: 0, ty: 0 });
  stateRef.current = { scale, tx, ty };

  const apply = (s: number, x: number, y: number) => {
    const ns = Math.max(1, Math.min(5, s));
    if (ns === 1) {
      setScale(1);
      setTx(0);
      setTy(0);
      return;
    }
    const max = 500 * ns;
    setScale(ns);
    setTx(Math.max(-max, Math.min(max, x)));
    setTy(Math.max(-max, Math.min(max, y)));
  };

  const zoomBy = (factor: number) => {
    const cur = stateRef.current;
    apply(cur.scale * factor, cur.tx, cur.ty);
  };

  const reset = () => apply(1, 0, 0);

  // Non-passive wheel listener so pinch/scroll zoom can preventDefault.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cur = stateRef.current;
      apply(cur.scale * (e.deltaY < 0 ? 1.18 : 1 / 1.18), cur.tx, cur.ty);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "+" || e.key === "=") zoomBy(1.3);
      if (e.key === "-") zoomBy(1 / 1.3);
      if (e.key === "0") reset();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
      pinchScale.current = stateRef.current.scale;
      dragStart.current = null;
    } else {
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        tx: stateRef.current.tx,
        ty: stateRef.current.ty,
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist.current > 0) {
        const cur = stateRef.current;
        apply(pinchScale.current * (d / pinchDist.current), cur.tx, cur.ty);
      }
      return;
    }
    if (dragStart.current) {
      const cur = stateRef.current;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (cur.scale > 1) {
        apply(cur.scale, dragStart.current.tx + dx, dragStart.current.ty + dy);
      }
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchDist.current = 0;
    if (pointers.current.size === 0) dragStart.current = null;
  };

  const onDoubleClick = () => {
    const cur = stateRef.current;
    if (cur.scale > 1) reset();
    else apply(2.5, 0, 0);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col bg-black/95 animate-fade-in"
      role="dialog"
      aria-label={`Photo viewer — ${alt}`}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="text-sm font-bold truncate">{alt}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => zoomBy(1 / 1.3)}
            className="flex h-10 w-10 items-center justify-center bg-white/15 text-xl font-bold text-gold-2 hover:bg-white/25"
            aria-label={t(lang, "lightbox.zoomOut")}
          >
            −
          </button>
          <span className="w-12 text-center text-sm font-bold">{Math.round(scale * 100)}%</span>
          <button
            type="button"
            onClick={() => zoomBy(1.3)}
            className="flex h-10 w-10 items-center justify-center bg-white/15 text-xl font-bold text-gold-2 hover:bg-white/25"
            aria-label={t(lang, "lightbox.zoomIn")}
          >
            +
          </button>
          <button
            type="button"
            onClick={reset}
            className="bg-white/15 px-3 py-2 text-sm font-bold hover:bg-white/25"
          >
            {t(lang, "lightbox.reset")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center bg-white/15 text-xl font-bold hover:bg-white/25"
            aria-label={t(lang, "lightbox.close")}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        className="relative flex-1 overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="lightbox-img absolute inset-0 m-auto max-h-full max-w-full object-contain"
          style={{
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
            cursor: scale > 1 ? "grab" : "zoom-in",
          }}
        />
      </div>

      <p className="pb-4 text-center text-xs text-white/60">
        {t(lang, "lightbox.hint")}
      </p>
    </div>
  );
}
