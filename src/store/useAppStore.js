import { create } from 'zustand'

export const useAppStore = create((set) => ({
  enabledFeatures: {
    tasks: true,
    moodboard: true,
    styleframes: true,
    script: true,
    motion: true
  },
  boardTheme: 'default',
  boardSize: 'medium',
  drawerOpen: false,
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  setEnabledFeatures: (features) => set({ enabledFeatures: features }),
  setBoardTheme: (theme) => set({ boardTheme: theme }),
  setBoardSize: (size) => set({ boardSize: size }),
}))
