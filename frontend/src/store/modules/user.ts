import { defineStore } from 'pinia';
import { computed, reactive } from 'vue';

export type PendingWorkflowAction =
  | { type: 'startCreation' }
  | { type: 'selectTitle'; payload: { title: string } };

interface UserState {
  token: string;
  trialRemaining: number;
  pendingWorkflowAction: PendingWorkflowAction | null;
  loginModalVisible: boolean;
}

const STORAGE_KEYS = {
  token: 'aw:user:token',
  trialRemaining: 'aw:user:trialRemaining',
  pendingWorkflowAction: 'aw:user:pendingWorkflowAction',
} as const;

const createInitialState = (): UserState => ({
  token: '',
  trialRemaining: 10,
  pendingWorkflowAction: null,
  loginModalVisible: false,
});

const safeGetStorage = <T>(key: string): T | null => {
  try {
    const value = uni.getStorageSync(key);
    return (value ?? null) as T | null;
  } catch (_) {
    return null;
  }
};

const safeSetStorage = (key: string, value: unknown): void => {
  try {
    uni.setStorageSync(key, value);
  } catch (_) {
    // ignore
  }
};

const safeRemoveStorage = (key: string): void => {
  try {
    uni.removeStorageSync(key);
  } catch (_) {
    // ignore
  }
};

export const useUserStore = defineStore('user', () => {
  const state = reactive<UserState>(createInitialState());

  const isLogin = computed(() => !!state.token);

  const hasTrial = computed(() => state.trialRemaining > 0);

  const hydrateFromCache = (): void => {
    const token = safeGetStorage<string>(STORAGE_KEYS.token);
    if (typeof token === 'string') state.token = token;

    const cachedTrial = safeGetStorage<number>(STORAGE_KEYS.trialRemaining);
    if (typeof cachedTrial === 'number' && Number.isFinite(cachedTrial)) {
      state.trialRemaining = Math.max(0, Math.floor(cachedTrial));
    } else {
      state.trialRemaining = 10;
    }

    const pending = safeGetStorage<PendingWorkflowAction>(
      STORAGE_KEYS.pendingWorkflowAction,
    );
    if (pending) state.pendingWorkflowAction = pending;
  };

  const setToken = (token: string): void => {
    state.token = token;
    safeSetStorage(STORAGE_KEYS.token, token);
  };

  const clearToken = (): void => {
    state.token = '';
    safeRemoveStorage(STORAGE_KEYS.token);
  };

  const setLoginModalVisible = (visible: boolean): void => {
    state.loginModalVisible = visible;
  };

  const requestLogin = (): void => {
    state.loginModalVisible = true;
  };

  const setTrialRemaining = (remaining: number): void => {
    const next = Math.max(0, Math.floor(remaining));
    state.trialRemaining = next;
    safeSetStorage(STORAGE_KEYS.trialRemaining, next);
  };

  const consumeTrial = (amount: number = 1): boolean => {
    const n = Math.max(1, Math.floor(amount));
    if (state.trialRemaining < n) return false;
    setTrialRemaining(state.trialRemaining - n);
    return true;
  };

  // Placeholder login: replace with real API later
  const login = async (): Promise<void> => {
    // simulate async
    await new Promise((resolve) => setTimeout(resolve, 300));
    const token = `mock_${Date.now()}`;
    setToken(token);
    state.loginModalVisible = false;
  };

  const ensureCanProcessArticle = (pendingAction: PendingWorkflowAction): boolean => {
    if (isLogin.value) return true;

    if (hasTrial.value) {
      return consumeTrial(1);
    }

    setPendingWorkflowAction(pendingAction);
    requestLogin();
    return false;
  };

  const logout = (): void => {
    clearToken();
  };

  const setPendingWorkflowAction = (action: PendingWorkflowAction | null): void => {
    state.pendingWorkflowAction = action;
    if (action) {
      safeSetStorage(STORAGE_KEYS.pendingWorkflowAction, action);
    } else {
      safeRemoveStorage(STORAGE_KEYS.pendingWorkflowAction);
    }
  };

  const consumePendingWorkflowAction = (): PendingWorkflowAction | null => {
    const action = state.pendingWorkflowAction;
    setPendingWorkflowAction(null);
    return action;
  };

  hydrateFromCache();

  return {
    state,
    isLogin,
    hasTrial,
    setToken,
    clearToken,
    setLoginModalVisible,
    requestLogin,
    setTrialRemaining,
    consumeTrial,
    login,
    ensureCanProcessArticle,
    logout,
    setPendingWorkflowAction,
    consumePendingWorkflowAction,
    hydrateFromCache,
  };
});
