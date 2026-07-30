import { create } from 'zustand'

interface UiState {
  filtersOpen: boolean
  setFiltersOpen: (open: boolean) => void
  toggleFilters: () => void
}

export const useUiStore = create<UiState>((set) => ({
  filtersOpen: false,
  setFiltersOpen: (open) => set({ filtersOpen: open }),
  toggleFilters: () => set((s) => ({ filtersOpen: !s.filtersOpen })),
}))
