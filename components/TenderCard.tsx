"use client";
import React from "react";
import {
  Star,
  Eye,
  AlertCircle,
  Activity,
  Clock,
  CheckCircle,
  Bookmark,
  Crown,
  MapPin,
  Globe,
  Building2,
  Calendar,
  FileText,
  ExternalLink,
} from "lucide-react";
import { truncateWords } from "@/lib/utils";
import { Tender } from "@/store";

interface Props {
  tender: Tender;
  onClick: (id: string) => void;
  onSave?: (id: string, currentlySaved: boolean) => void;
  onMarkApplied?: (id: string) => void;
}

export function TenderCard({ tender, onClick, onSave, onMarkApplied }: Props) {
  const tenderWithSource = tender as Tender & {
    source?: string;
    location?: string | null;
    issued_date?: string | null;
  };

  const timeToDeadline = new Date(tender.deadline).getTime() - Date.now();
  const daysToDeadline = timeToDeadline / (1000 * 60 * 60 * 24);
  const isExpiring = daysToDeadline >= 0 && daysToDeadline < 14;
  const isActive = daysToDeadline >= 14;
  const locationDisplay = tenderWithSource.location || tender.agency || "N/A";
  const issuedDisplay = tenderWithSource.issued_date || null;
  const showLocation = locationDisplay && locationDisplay !== "N/A";
  const showIssued = !!issuedDisplay && issuedDisplay !== "N/A";
  const isNyscr = tenderWithSource.source === "nyscr";

  const getMatchQuality = () => {
    if (tender.relevance_score >= 8) return 3;
    if (tender.relevance_score >= 5) return 2;
    return 1;
  };
  const crowns = getMatchQuality();

  return (
    <div className="rounded-xl border border-border bg-card px-5 py-4 flex flex-col gap-3">
      {/* Badges row */}
      <div className="flex flex-wrap gap-1.5">
        {tender.relevance_score >= 8 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
            <Star size={11} /> Recommended
          </span>
        )}
        {tender.relevance_score === 7 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-800 text-amber-200">
            <Star size={11} /> Fair Match
          </span>
        )}
        {tender.relevance_score >= 5 && tender.relevance_score < 7 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
            <Eye size={11} /> May Match
          </span>
        )}
        {tender.relevance_score < 5 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
            <AlertCircle size={11} /> Low Match
          </span>
        )}
        {tender.applied && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            <CheckCircle size={11} /> Applied
          </span>
        )}
        {tender.saved && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
            <Bookmark size={11} /> Saved
          </span>
        )}
        {!tender.applied && isExpiring && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
            <Clock size={11} /> Expiring Soon
          </span>
        )}
        {!tender.applied && isActive && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <Activity size={11} /> Active
          </span>
        )}
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600">
          {tender.portal === "NYSCR" ? (
            <>
              <MapPin size={11} /> NYSCR
            </>
          ) : (
            <>
              <Globe size={11} /> SAM.gov
            </>
          )}
        </span>
      </div>

      {/* Title + score */}
      <div className="flex items-start justify-between gap-3">
        <h3
          onClick={() =>
            isNyscr
              ? window.open(tender.source_url, "_blank", "noopener,noreferrer")
              : onClick(tender.id)
          }
          className="text-sm font-semibold text-foreground leading-snug cursor-pointer hover:text-primary transition-colors min-w-0"
        >
          {truncateWords(tender.title, 12)}
        </h3>
        <div className="shrink-0 flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-0.5 text-amber-500">
            <Crown
              size={15}
              fill={crowns >= 1 ? "currentColor" : "none"}
              opacity={crowns >= 1 ? 1 : 0.25}
            />
            <Crown
              size={15}
              fill={crowns >= 2 ? "currentColor" : "none"}
              opacity={crowns >= 2 ? 1 : 0.25}
            />
            <Crown
              size={15}
              fill={crowns >= 3 ? "currentColor" : "none"}
              opacity={crowns >= 3 ? 1 : 0.25}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {tender.relevance_score}/10 Match
          </span>
        </div>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Building2 size={13} /> {tender.agency}
        </span>
        {showLocation && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={13} /> {locationDisplay}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <FileText size={13} /> {tender.notice_type}
        </span>
        {showIssued && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar size={13} /> Issued: {issuedDisplay}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={13} /> Due {tender.deadline}
        </span>
      </div>

      {/* Scope summary */}
      <p className="text-sm text-muted-foreground leading-relaxed">
        {truncateWords(tender.scope_summary, 35)}
      </p>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-border">
        {/* Primary action — full width on mobile */}
        {isNyscr ? (
          <a
            href={tender.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity w-full sm:w-auto"
          >
            <ExternalLink size={14} /> View on NY State CR
          </a>
        ) : (
          <button
            onClick={() => onClick(tender.id)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity w-full sm:w-auto"
          >
            View Details
          </button>
        )}

        {/* Secondary actions — split evenly on mobile */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSave?.(tender.id, !!tender.saved)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-background text-sm text-foreground hover:bg-muted transition-colors flex-1 sm:flex-none"
          >
            <Bookmark size={14} fill={tender.saved ? "currentColor" : "none"} />
            {tender.saved ? "Saved" : "Save"}
          </button>
          {!tender.applied && (
            <button
              onClick={() => onMarkApplied?.(tender.id)}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-background text-sm text-foreground hover:bg-muted transition-colors flex-1 sm:flex-none"
            >
              <CheckCircle size={14} /> Mark Applied
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
