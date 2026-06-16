import { create } from "zustand";

export interface UserProfile {
  trade: string;
  location: string;
  size: "small" | "medium" | "large";
  email: string;
  description?: string;
  scheduleId?: string;
  saved: boolean;
}

export interface Tender {
  id: string; // We'll map the Qdrant ID or notice_id
  notice_id: string;
  title: string;
  agency: string;
  deadline: string;
  contract_value: string;
  project_size: "small" | "medium" | "large" | "unknown";
  bond_requirement: string;
  scope_summary: string;
  contact: string;
  notice_type: string;
  source_url: string;
  portal: string;
  relevance_score: number;
  scraped_at: string;
  viewed: boolean;
  applied: boolean;
  saved?: boolean;
  stale?: boolean; // Front-end flag
}

interface AppState {
  profile: UserProfile;
  setProfile: (profile: Partial<UserProfile>) => void;

  tenders: Tender[];
  setTenders: (tenders: Tender[]) => void;
  updateTenderStatus: (id: string, updates: Partial<Tender>) => void;

  isScraping: boolean;
  setIsScraping: (val: boolean) => void;

  isLoading: boolean;
  setIsLoading: (val: boolean) => void;

  error: string | null;
  setError: (err: string | null) => void;

  fetchProfile: () => Promise<{ ok: boolean }>;
}

export const useStore = create<AppState>((set) => ({
  profile: {
    trade: "",
    location: "",
    size: "medium",
    email: "",
    description: "",
    saved: false,
  },
  setProfile: (updates) =>
    set((state) => ({ profile: { ...state.profile, ...updates } })),

  tenders: [],
  setTenders: (tenders) => set({ tenders }),
  updateTenderStatus: (id, updates) =>
    set((state) => ({
      tenders: state.tenders.map((t) =>
        t.id === id || t.notice_id === id ? { ...t, ...updates } : t,
      ),
    })),

  isScraping: false,
  setIsScraping: (val) => set({ isScraping: val }),

  isLoading: false,
  setIsLoading: (val) => set({ isLoading: val }),

  error: null,
  setError: (err) => set({ error: err }),

  fetchProfile: async () => {
    try {
      const res = await fetch("/api/profile");
      if (!res.ok) throw new Error("No profile");
      const data = await res.json();
      set((state) => ({ profile: { ...state.profile, ...data, saved: true } }));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  },
}));
