import { useCallback, useMemo, useState, type ReactNode } from "react";
import { PreviewContext, type PreviewDraft } from "./previewContext";

export function OnboardingPreviewProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<PreviewDraft>({});

  const setField = useCallback(<K extends keyof PreviewDraft>(key: K, value: PreviewDraft[K]) => {
    setDraft((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
  }, []);

  const value = useMemo(() => ({ draft, setField }), [draft, setField]);

  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>;
}
