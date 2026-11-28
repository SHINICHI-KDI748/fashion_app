"use client";

import { useState, useEffect, useCallback } from "react";
import type { FashionAnalysis } from "@/types/fashion";

export interface HistoryEntry {
  id: string;
  date: string;
  image: string;
  analysis: FashionAnalysis;
}

const KEY = "stylscore_history";
const MAX = 20;

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const save = useCallback((image: string, analysis: FashionAnalysis) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      image,
      analysis,
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
    return entry;
  }, []);

  const remove = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return { history, save, remove };
}
