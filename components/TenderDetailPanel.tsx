"use client";
import { formatScopeSummary } from "@/lib/utils";
import { Tender } from "@/store";
import { ExternalLink, X } from "lucide-react";

interface Props {
  tender: Tender;
  onClose: () => void;
  onMarkApplied: () => void;
}

export function TenderDetailPanel({ tender, onClose, onMarkApplied }: Props) {
  const tenderWithSource = tender as Tender & { source?: string };

  if (tenderWithSource.source === "nyscr") {
    return null;
  }

  const detailItems = [
    ["Agency", tender.agency],
    ["Deadline", tender.deadline],
    ["Value", tender.contract_value],
    ["Bond Req", tender.bond_requirement],
    ["Notice Type", tender.notice_type],
    ["Score", `${tender.relevance_score}/10`],
  ];

  return (
    <>
      <button
        type="button"
        aria-label="Close tender details"
        onClick={onClose}
        className="fixed inset-0 top-[56px] sm:top-0 bg-black/40 z-40"
      />

      <aside
        className="
      fixed z-50 flex flex-col overflow-hidden
      bg-card border-border shadow-xl
      bottom-0 left-0 right-0 top-[56px]
      rounded-t-2xl border-t
      sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[480px]
      sm:rounded-none sm:border-t-0 sm:border-l
    "
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex flex-col px-5 pt-4 pb-3 border-b border-border shrink-0 gap-2">
          {/* Top row: label + close */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Tender details
            </p>
            <button
              type="button"
              onClick={onClose}
              className="h-7 w-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </div>

          {/* Title row: full width, no competition */}
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-snug">
              {tender.title}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {tender.agency}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
          {/* Detail grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {detailItems.map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                <p className="text-sm text-foreground font-medium">{value}</p>
              </div>
            ))}
          </div>

          {/* Scope summary */}
          <div className="rounded-lg bg-muted px-4 py-3 flex flex-col gap-3">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Scope summary
            </p>
            {formatScopeSummary(tender.scope_summary).map((para, i) => (
              <p
                key={i}
                className="text-sm text-muted-foreground leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <a
              href={tender.source_url}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <ExternalLink size={14} />
              View on {tender.portal === "NYSCR" ? "NYSCR" : "SAM.gov"}
            </a>
            <button
              onClick={onMarkApplied}
              disabled={tender.applied}
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-border bg-background text-sm text-foreground hover:bg-muted disabled:opacity-50 transition-colors"
            >
              {tender.applied ? "Applied" : "Mark Applied"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
