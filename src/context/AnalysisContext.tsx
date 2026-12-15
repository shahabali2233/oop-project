import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AlgorithmId, AnalysisPayload, Scoring } from '../lib/types';

export interface Draft {
  reference: string;
  query: string;
  algorithm: AlgorithmId;
  scoring: Scoring;
}

export const DEFAULT_SCORING: Scoring = { match: 2, mismatch: -1, gap: -2 };

interface AnalysisContextValue {
  draft: Draft;
  setDraft: (patch: Partial<Draft>) => void;
  analysis: AnalysisPayload | null;
  setAnalysis: (payload: AnalysisPayload | null) => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState<Draft>({
    reference: '',
    query: '',
    algorithm: 'smith-waterman',
    scoring: DEFAULT_SCORING,
  });
  const [analysis, setAnalysis] = useState<AnalysisPayload | null>(null);

  const value = useMemo<AnalysisContextValue>(
    () => ({
      draft,
      setDraft: (patch) => setDraftState((current) => ({ ...current, ...patch })),
      analysis,
      setAnalysis,
    }),
    [draft, analysis],
  );

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalysis(): AnalysisContextValue {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis must be used inside an AnalysisProvider');
  return context;
}
