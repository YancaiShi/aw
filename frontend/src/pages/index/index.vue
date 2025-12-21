<script setup lang="ts">
import { useWorkflowStore, useUserStore } from '@/store';
import WorkflowInput from '@/components/workflow/workflow-input/index.vue';
import TitleSelector from '@/components/workflow/title-selector/index.vue';
import ResultDisplay from '@/components/workflow/result-display/index.vue';
import BaseButton from '@/components/base/base-button/index.vue';
import BaseIcon from '@/components/base/base-icon/index.vue';
import { ref, computed, onUnmounted, watch, onMounted } from 'vue';

declare const uni: any;

const store = useWorkflowStore();
const userStore = useUserStore();

onMounted(() => {
  // FORCE RESET loading to ensure no stuck overlays
  store.setLoading(false);
});

// Context-aware loading tips based on current step
const creatingTips = [
  '正在深度分析主题...',
  '正在构思爆款切入点...',
  '正在生成文章初稿...',
  '正在寻找情感共鸣点...',
  '正在构思爆款标题...',
];

const processingTips = [
  '正在进行合规性审查...',
  '正在优化文章细节...',
  '正在调整段落节奏...',
  '正在进行排版美化...',
  '正在生成最终预览...',
];

const loadingTips = computed(() => {
  return store.state.currentStep === 'processing' ? processingTips : creatingTips;
});

const currentTipIndex = ref(0);
let tipInterval: number | null = null;

const currentStepIndex = computed(() => {
  switch (store.state.currentStep) {
    case 'input':
    case 'creating':
      return 0;
    case 'title-selection':
      return 1;
    case 'processing': // Transitioning to result, show step 2 (Step 3) as active
    case 'result':
      return 2;
    default:
      return 0;
  }
});

const steps = [
  { name: '构思', icon: 'light-bulb' },
  { name: '选题', icon: 'target' },
  { name: '成稿', icon: 'document-text' }
];

const handleCancel = () => {
  uni.vibrateShort();
  store.resetState();
};

const handleLoginSuccess = async (): Promise<void> => {
  const pending = userStore.consumePendingWorkflowAction();
  if (!pending) return;

  if (pending.type === 'startCreation') {
    await store.startCreation();
    return;
  }

  if (pending.type === 'selectTitle') {
    await store.selectTitle(pending.payload.title);
  }
};

watch(() => store.state.isLoading, (isLoading) => {
  if (isLoading) {
    currentTipIndex.value = 0;
    tipInterval = setInterval(() => {
      currentTipIndex.value = (currentTipIndex.value + 1) % loadingTips.value.length;
    }, 2000);
  } else {
    if (tipInterval) clearInterval(tipInterval);
    tipInterval = null;
  }
});

onUnmounted(() => {
  if (tipInterval) clearInterval(tipInterval);
});
</script>

<template>
  <view class="page-container relative aw-bg h-screen flex flex-col overflow-hidden font-sans">
    <!-- Header / Branding (Sheet Style) -->
    <view 
      class="aw-surface z-30 transition-all duration-300 relative"
      :class="store.state.currentStep === 'result' ? '' : 'shadow-[0_4px_20px_rgba(0,0,0,0.02)]'"
      style="padding-top: calc(0.75rem + env(safe-area-inset-top));"
    >
      <view class="px-6 pb-4">
        <!-- Top Row: Logo & User Status -->
        <view class="flex items-center justify-between mb-6">
          <view class="flex items-center gap-3">
            <view class="w-9 h-9 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
               <base-icon name="sparkles" :size="18" />
            </view>
            <view class="flex flex-col">
              <text class="text-[17px] font-bold text-slate-800 dark:text-white tracking-tight leading-none">爆文创作助手</text>
              <text class="text-[11px] text-slate-400 mt-1 font-medium tracking-wide">AI驱动 · 爆文生产流</text>
            </view>
          </view>
          
          <view class="flex items-center gap-2">
            <view
              v-if="!userStore.isLogin"
              class="text-[10px] px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/30 font-bold"
            >
              剩余 {{ userStore.state.trialRemaining }} 次
            </view>
            <view 
              class="text-[10px] px-2.5 py-1 rounded-full border font-bold flex items-center gap-1.5 transition-colors"
              :class="userStore.isLogin ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' : 'aw-surface-2 aw-text-muted aw-border'"
            >
              <view class="w-1.5 h-1.5 rounded-full" :class="userStore.isLogin ? 'bg-emerald-500' : 'bg-slate-300'"></view>
              {{ userStore.isLogin ? '已登录' : '未登录' }}
            </view>
          </view>
        </view>

        <!-- Minimal Step Indicator -->
        <view class="flex items-center justify-between px-1 relative">
           <view 
              v-for="(step, index) in steps" 
              :key="index"
              class="flex items-center gap-2 group transition-all duration-500 relative z-10"
              :class="index <= currentStepIndex ? 'opacity-100' : 'opacity-40 grayscale'"
           >
              <view 
                class="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all duration-500"
                :class="[
                  index < currentStepIndex 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' 
                    : index === currentStepIndex 
                      ? 'bg-white dark:bg-slate-900 border-blue-600 text-blue-600 ring-4 ring-blue-50 dark:ring-blue-900/20' 
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                ]"
              >
                <base-icon v-if="index < currentStepIndex" name="check" :size="12" />
                <text v-else>{{ index + 1 }}</text>
              </view>
              <text 
                class="text-xs font-bold transition-colors duration-300 hidden sm:block"
                :class="index <= currentStepIndex ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'"
              >
                {{ step.name }}
              </text>
              
              <!-- Connector Line -->
              <view 
                v-if="index < steps.length - 1" 
                class="absolute left-8 w-[calc(100vw/3-2rem)] h-[2px] -z-10 transition-colors duration-500"
                :class="index < currentStepIndex ? 'bg-blue-500' : 'bg-slate-100 dark:bg-slate-800'"
              ></view>
           </view>
        </view>
      </view>
    </view>

    <!-- Main Content Area -->
    <view class="flex-1 w-full relative overflow-hidden aw-bg">
      
      <!-- Loading Overlay -->
      <view 
        v-if="store.state.isLoading" 
        class="absolute inset-0 z-50 flex flex-col items-center justify-center aw-surface-overlay backdrop-blur-md p-8 animate-fade-in"
      >
        <view class="relative mb-10">
          <view class="w-20 h-20 border-[3px] border-slate-100 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin"></view>
          <view class="absolute inset-0 flex items-center justify-center text-blue-600 animate-pulse">
            <base-icon name="robot" :size="32" />
          </view>
        </view>
        
        <view class="text-xl font-bold text-slate-800 dark:text-white mb-3 text-center tracking-tight">{{ store.state.loadingMessage }}</view>
        <view class="text-sm text-slate-500 dark:text-slate-400 mb-12 text-center h-6 leading-6 transition-all duration-300 font-medium">
          {{ loadingTips[currentTipIndex] }}
        </view>
        
        <base-button
          type="text"
          size="md"
          @click="handleCancel"
          class="text-slate-400 hover:text-slate-600"
        >
          取消生成
        </base-button>
      </view>

      <!-- Content Views -->
      <view class="h-full w-full flex flex-col transition-all duration-500 ease-out">
        <workflow-input v-if="store.state.currentStep === 'input'" class="flex-1" key="input" />
        <title-selector v-else-if="store.state.currentStep === 'title-selection'" class="flex-1" key="title" />
        <result-display v-else-if="store.state.currentStep === 'result'" class="flex-1" key="result" />
        
        <!-- Fallback -->
        <view 
          v-else-if="!store.state.isLoading && store.state.currentStep !== 'creating' && store.state.currentStep !== 'processing'" 
          class="flex-1 flex items-center justify-center aw-text-muted text-sm"
          key="fallback"
        >
          未知状态: {{ store.state.currentStep }}
        </view>
      </view>
    </view>

    <login-modal @success="handleLoginSuccess" />
  </view>
</template>

<style lang="scss">
page {
  background-color: var(--aw-bg);
  height: 100vh;
  overflow: hidden;
}

/* Global Transition Styles */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes fadeIn {
  from { opacity: 0; backdrop-filter: blur(0); }
  to { opacity: 1; backdrop-filter: blur(12px); }
}
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
</style>
