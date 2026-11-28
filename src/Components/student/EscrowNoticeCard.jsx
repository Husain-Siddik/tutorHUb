import { ShieldCheck, Check } from "lucide-react";

export default function EscrowNoticeCard() {
  return (
    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5 sm:p-6 shadow-xs">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-base-content sm:text-base">
            Two-Phase Escrow Protection
          </h2>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-base-content/75">
            Your coins are temporarily locked in escrow (<code className="rounded bg-base-200 px-1.5 py-0.5 text-xs font-semibold text-primary">heldCoins</code>) when a tutoring session is requested. Coins are only transferred to the instructor once you complete your lesson. If the request is cancelled or rejected, your coins are refunded instantly.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-primary">
            <span className="flex items-center gap-1"><Check className="h-3 w-3" strokeWidth={2.5} /> Zero risk cancellation</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Check className="h-3 w-3" strokeWidth={2.5} /> Automatic dispute holds</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Check className="h-3 w-3" strokeWidth={2.5} /> Verified completion releases</span>
          </div>
        </div>
      </div>
    </div>
  );
}
