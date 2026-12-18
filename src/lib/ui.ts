/**
 * Warm Graphite UI — Shared Primitive Classes
 * Utilitarian / editorial design system tokens for ExcaliSpace.
 */

export const SURFACE = "bg-white dark:bg-[#1C1B19]";
export const CANVAS_BG = "bg-[#F4F3EF] dark:bg-[#141312]";

export const CARD =
  "rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19]";

export const LABEL =
  "text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wide";

export const INPUT =
  "w-full h-9 px-2.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-accent transition-colors";

export const INPUT_SM =
  "w-full h-8 px-2.5 text-xs rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-accent transition-colors";

export const TEXTAREA =
  "w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1B19] font-mono text-xs leading-relaxed text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-accent transition-colors";

export const SELECT =
  "h-8 px-2.5 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] text-zinc-900 dark:text-zinc-100 text-xs font-mono focus:outline-none focus:border-accent transition-colors cursor-pointer";

export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-accent-ink hover:bg-accent-strong text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

export const BTN_GHOST =
  "inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

export const BTN_DANGER =
  "inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-bad/30 bg-bad/10 hover:bg-bad/20 text-bad text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

export const MODAL_BACKDROP =
  "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40";

export const MODAL_PANEL =
  "w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] shadow-2xl text-zinc-900 dark:text-zinc-100";

export const ALERT_ERR =
  "flex items-center gap-2 p-3 rounded border border-bad/30 bg-bad/10 text-xs text-bad";

export const ALERT_OK =
  "flex items-center gap-2 p-3 rounded border border-ok/30 bg-ok/10 text-xs text-ok";
