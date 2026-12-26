"use client";
import { useSelector } from "react-redux";
export default function Loading() {
  const isLoading = useSelector((state) => state.global.loading);
  if (!isLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center w-full h-screen bg-white/70 dark:bg-[#121212]/70 backdrop-blur-sm"
    >
      <div className="hoh-spinner" style={{ "--hoh-spin-size": "56px" }}><span /></div>
      <p className="hoh-spinner-label">Loading…</p>
    </div>
  );
}
