import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMigratingZustandStorage } from '@/utils/storage';

const ENTITLEMENT_STORE_KEY = 'primeform-entitlement';

interface EntitlementState {
  isPro: boolean;
  hasActiveTrial: boolean;
  isLoading: boolean;
  lastCheckedAt: string | null;
  productId: string | null;
  expiresAt: string | null;

  setEntitlement: (payload: {
    isPro: boolean;
    hasActiveTrial?: boolean;
    productId?: string | null;
    expiresAt?: string | null;
  }) => void;
  setLoading: (isLoading: boolean) => void;
  setDevProOverride: (isPro: boolean) => void;
  clearEntitlement: () => void;
}

const emptyEntitlement = {
  isPro: false,
  hasActiveTrial: false,
  productId: null,
  expiresAt: null,
};

export const useEntitlementStore = create<EntitlementState>()(
  persist(
    (set) => ({
      ...emptyEntitlement,
      isLoading: false,
      lastCheckedAt: null,

      setEntitlement: ({ isPro, hasActiveTrial = false, productId = null, expiresAt = null }) =>
        set({
          isPro,
          hasActiveTrial,
          productId,
          expiresAt,
          lastCheckedAt: new Date().toISOString(),
        }),

      setLoading: (isLoading) => set({ isLoading }),

      setDevProOverride: (isPro) =>
        set({
          isPro,
          hasActiveTrial: false,
          productId: isPro ? 'dev.override.pro' : null,
          expiresAt: null,
          lastCheckedAt: new Date().toISOString(),
        }),

      clearEntitlement: () =>
        set({
          ...emptyEntitlement,
          isLoading: false,
          lastCheckedAt: new Date().toISOString(),
        }),
    }),
    {
      name: ENTITLEMENT_STORE_KEY,
      storage: createJSONStorage(() =>
        createMigratingZustandStorage(ENTITLEMENT_STORE_KEY, 'posturecore-entitlement')
      ),
    }
  )
);
