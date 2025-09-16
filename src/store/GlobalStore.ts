import { create } from "zustand";
import { persist } from "zustand/middleware";

type State = {
  allotmentDate: Date | null;
  createScheme: boolean;
  schemeType: string | null;
  dayCloseDate: string | null;
  FYStartDate: string | null;
  FYEndDate: string | null;
};

type Action = {
  setAllotmentDate: (date: Date | null) => void;
  setDayCloseDate: (date: string | null) => void;
  setFYStartDate: (date: string | null) => void;
  setFYEndDate: (date: string | null) => void;
  setCreateScheme: (scheme: boolean) => void;
  setSchemeType: (data: string | null) => void;
};

export const useGlobalStore = create(
  persist<State & Action>(
    (set) => ({
      allotmentDate: null,
      dayCloseDate: null,
      FYStartDate: null,
      FYEndDate: null,
      createScheme: true,
      schemeType: "",
      setAllotmentDate: (date) => set(() => ({ allotmentDate: date })),
      setDayCloseDate: (date) => set(() => ({ dayCloseDate: date })),
      setFYStartDate: (date) => set(() => ({ FYStartDate: date })),
      setFYEndDate: (date) => set(() => ({ FYEndDate: date })),
      setCreateScheme: (scheme) => set(() => ({ createScheme: scheme })),
      setSchemeType: (data) =>
        set(() => ({
          schemeType: data,
        })),
    }),
    { name: "global-store" }
  )
);
