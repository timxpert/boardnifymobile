import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (user) => set({ isAuthenticated: true, user }),
      logout: () => set({ isAuthenticated: false, user: null }),
      
      settings: {
        showTaskTracker: true,
        showMoodboard: true,
        showStyleFrames: true,
        showScript: true,
        showMotion: true,
        emailNotifications: true,
        autoOrganize: true,
        theme: 'purple',
        previewSize: 'M',
      },
      updateSetting: (key, value) => set((state) => ({
        settings: { ...state.settings, [key]: value }
      })),
      
      isDrawerOpen: false,
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
      setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
    }),
    {
      name: 'boardnify-storage',
    }
  )
);
