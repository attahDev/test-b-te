// Shared date format and button styles for the admin pages.
export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });

export const button = "rounded-full border border-white/20 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E97868]";

export const field = "w-full rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#E97868] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E97868]/40";
