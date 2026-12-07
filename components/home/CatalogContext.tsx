'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

type CatalogState = {
  cat: string;
  all: boolean;
  setCat: (k: string) => void;
  setAll: (v: boolean) => void;
};

const Ctx = createContext<CatalogState | null>(null);

/** Kategori aktif dipakai bersama oleh menu kategori di header dan bagian Katalog. */
export function CatalogProvider({ children, initial }: { children: ReactNode; initial: string }) {
  const [cat, setCatState] = useState<string>(initial);
  const [all, setAll] = useState(false);
  const setCat = (k: string) => {
    setCatState(k);
    setAll(false);
  };
  return <Ctx.Provider value={{ cat, all, setCat, setAll }}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCatalog harus dipakai di dalam <CatalogProvider>');
  return v;
}
