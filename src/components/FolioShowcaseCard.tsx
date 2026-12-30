"use client";

import { motion } from "motion/react";

export function FolioShowcaseCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.85, ease: "easeOut" }}
      className="relative mb-12"
    >
      <div className="absolute -inset-6 bg-gradient-to-tr from-violet-600/25 via-orange-500/15 to-blue-600/20 blur-[90px] rounded-full pointer-events-none" />
      <div className="relative w-[280px] sm:w-[320px] rounded-[34px] border border-white/12 bg-gradient-to-b from-white/[0.06] via-white/[0.02] to-black/90 p-5 shadow-2xl shadow-violet-500/15 backdrop-blur-xl text-left">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-[11px] font-serif font-bold text-orange-400">
              F
            </span>
            <span className="text-[12px] font-semibold tracking-tight text-white/90">
              FolioReader Library
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[9px] font-bold uppercase tracking-widest text-emerald-400">
            API 26+
          </span>
        </div>

        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-black/60 border border-white/[0.08] mb-3.5">
          <span className="text-[11px] text-[#71717a]">
            Search books or enter vault key...
          </span>
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400/80" />
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400/60" />
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-3.5">
          <div className="h-24 rounded-xl border border-white/10 bg-gradient-to-b from-slate-800/80 to-slate-950 p-2.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-white/90 leading-tight">
              Meditations
            </span>
            <span className="text-[9px] text-zinc-400">Ch. 4</span>
          </div>
          <div className="h-24 rounded-xl border border-orange-500/30 bg-gradient-to-b from-orange-950/60 to-zinc-950 p-2.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-orange-200 leading-tight">
              1984 Classics
            </span>
            <span className="text-[9px] text-orange-400">Reading</span>
          </div>
          <div className="h-24 rounded-xl border border-emerald-500/25 bg-gradient-to-b from-emerald-950/50 to-zinc-950 p-2.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-emerald-100 leading-tight">
              Sherlock
            </span>
            <span className="text-[9px] text-emerald-400">Offline</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-orange-500/[0.07] border border-orange-500/20">
          <span className="text-[10px] font-semibold text-orange-300">
            AES-256-GCM Vault &amp; App Lock
          </span>
          <span className="text-[10px] font-mono font-bold text-orange-400">
            Split AAB
          </span>
        </div>
      </div>
    </motion.div>
  );
}
