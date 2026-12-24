import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface OnboardingState {
  completedUserIds: string[]
  isActive: boolean
  currentStep: number

  startIfFirstTime: (userId: string) => void
  startTour: () => void
  setStep: (step: number) => void
  nextStep: (totalSteps: number, userId?: string) => void
  prevStep: () => void
  finishTour: (userId?: string) => void
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      completedUserIds: [],
      isActive: false,
      currentStep: 0,

      startIfFirstTime: (userId) => {
        if (!userId) return
        const { completedUserIds, isActive } = get()
        if (isActive || completedUserIds.includes(userId)) return
        set({ isActive: true, currentStep: 0 })
      },

      startTour: () => {
        set({ isActive: true, currentStep: 0 })
      },

      setStep: (step) => set({ currentStep: Math.max(0, step) }),

      nextStep: (totalSteps, userId) => {
        const { currentStep } = get()
        if (currentStep + 1 >= totalSteps) {
          get().finishTour(userId)
        } else {
          set({ currentStep: currentStep + 1 })
        }
      },

      prevStep: () => {
        set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) }))
      },

      finishTour: (userId) => {
        set((s) => ({
          isActive: false,
          currentStep: 0,
          completedUserIds:
            userId && !s.completedUserIds.includes(userId)
              ? [...s.completedUserIds, userId]
              : s.completedUserIds,
        }))
      },
    }),
    {
      name: 'karsa-onboarding-store',
      partialize: (state) => ({
        completedUserIds: state.completedUserIds,
      }),
    },
  ),
)
