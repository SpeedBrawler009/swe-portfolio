interface SectionDividerProps {
  label?: string;
}

export function SectionDivider({ label }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto max-w-6xl px-4 sm:px-6 py-2"
    >
      <div className="relative flex items-center justify-center">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <div className="absolute flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-white/60 bg-[#0c111d] shadow-[0_0_10px_rgba(255,255,255,0.35)]" />
        {label && (
          <span className="absolute -top-3 max-w-[calc(100vw-4rem)] truncate whitespace-nowrap rounded-full border border-white/[0.14] bg-[#0e1422] px-3 py-0.5 text-[10px] font-mono tracking-widest text-slate-200 uppercase shadow-sm">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
