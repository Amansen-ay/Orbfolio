import { createContext, useContext, useEffect } from "react";

/** Values typed on the current onboarding step that the phone preview shows before they are saved. */
export type PreviewDraft = {
  displayName?: string;
  username?: string;
  avatar?: string;
  bio?: string;
  location?: string;
};

type PreviewContextValue = {
  draft: PreviewDraft;
  setField: <K extends keyof PreviewDraft>(key: K, value: PreviewDraft[K]) => void;
};

export const PreviewContext = createContext<PreviewContextValue>({
  draft: {},
  setField: () => {},
});

export function usePreviewDraft() {
  return useContext(PreviewContext).draft;
}

/** Push a step's current input value into the live phone preview. */
export function useSyncPreview<K extends keyof PreviewDraft>(key: K, value: PreviewDraft[K]) {
  const { setField } = useContext(PreviewContext);

  useEffect(() => {
    setField(key, value);
  }, [key, value, setField]);
}
