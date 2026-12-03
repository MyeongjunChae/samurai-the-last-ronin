"use client";

import { createContext, useContext, type ReactNode } from "react";

export type Quality = "high" | "low";

const QualityContext = createContext<Quality>("high");

export function QualityProvider({ value, children }: { value: Quality; children: ReactNode }) {
  return <QualityContext.Provider value={value}>{children}</QualityContext.Provider>;
}

export function useQuality(): Quality {
  return useContext(QualityContext);
}
