<script setup lang="ts">
import { useWorkflowStore } from '@/store';
import WorkflowInput from '@/components/workflow/WorkflowInput/index.vue';
import TitleSelector from '@/components/workflow/TitleSelector/index.vue';
import ResultDisplay from '@/components/workflow/ResultDisplay/index.vue';
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const store = useWorkflowStore();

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
    case 'processing':
      return 1;
    case 'result':
      return 2;
    default:
      return 0;
  }
});

const steps = [
  { name: '构思', icon: '💡' },
  { name: '选题', icon: '🎯' },
  { name: '成稿', icon: '📝' }
];

const handleCancel = () => {
  uni.vibrateShort();
  store.resetState();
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
  <view class="page-container relative bg-gray-50 h-screen flex flex-col overflow-hidden">
    <!-- Header / Branding -->
    <view 
      class="pt-16 px-6 pb-12 bg-linear-to-br from-blue-600 to-indigo-700 text-white relative overflow-hidden"
      style="padding-top: calc(4rem + env(safe-area-inset-top));"
    >
      <!-- Decorative circles -->
      <view class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></view>
      <view class="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-10 -mb-10 blur-2xl"></view>
      
      <view class="relative z-10">
        <view class="text-3xl font-extrabold mb-2 tracking-tight">爆文创作助手</view>
        <view class="text-blue-100 text-sm font-medium opacity-90">AI驱动的微信公众号爆款内容生产流</view>

        <!-- Step Indicator -->
        <view class="flex items-center justify-between mt-8 relative">
          <view v-for="(step, index) in steps" :key="index" class="flex flex-col items-center flex-1 relative group">
            <!-- Line connector -->
            <view v-if="index < steps.length - 1" class="absolute top-3.5 left-[50%] w-full h-[2px] bg-white/20">
               <view class="h-full bg-white/90 transition-all duration-500 ease-out" :style="{ width: index < currentStepIndex ? '100%' : '0%' }"></view>
            </view>
            
            <!-- Circle -->
            <view 
              class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 z-10 border-2"
              :class="index <= currentStepIndex ? 'bg-white border-white text-blue-600 scale-110 shadow-lg' : 'bg-transparent border-white/30 text-white/60'"
            >
              <text v-if="index < currentStepIndex" class="font-bold">✓</text>
              <text v-else>{{ index + 1 }}</text>
            </view>
            
            <!-- Label -->
            <text 
              class="text-xs mt-2 font-medium transition-all duration-300"
              :class="index <= currentStepIndex ? 'text-white opacity-100 translate-y-0' : 'text-blue-200 opacity-60 translate-y-0.5'"
            >
              {{ step.name }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <!-- Content Area (Overlapping Header) -->
    <view 
      class="flex-1 -mt-8 px-4 overflow-hidden flex flex-col z-20"
      style="padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));"
    >
      
      <!-- Loading State -->
      <view v-if="store.state.isLoading" class="flex-1 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/50">
        <view class="relative mb-8">
          <view class="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></view>
          <view class="absolute inset-0 flex items-center justify-center">
            <text class="text-2xl animate-pulse">🤖</text>
          </view>
        </view>
        
        <view class="text-xl font-bold text-gray-800 mb-2 text-center">{{ store.state.loadingMessage }}</view>
        <view class="text-sm text-gray-500 mb-10 text-center px-8 leading-relaxed h-5 transition-all duration-500">
          {{ loadingTips[currentTipIndex] }}
        </view>
        
        <button 
          class="px-8 py-2.5 text-sm font-medium text-gray-500 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-full transition-all active:scale-95 flex items-center"
          @click="handleCancel"
        >
          <text class="mr-1">✕</text> 取消生成
        </button>
      </view>

      <!-- Steps -->
      <WorkflowInput v-else-if="store.state.currentStep === 'input'" />
      <TitleSelector v-else-if="store.state.currentStep === 'title-selection'" class="flex-1" />
      <ResultDisplay v-else-if="store.state.currentStep === 'result'" />
      
      <!-- Intermediate States -->
      <view v-else-if="store.state.currentStep === 'creating' || store.state.currentStep === 'processing'" class="hidden">
        <!-- These states are handled by the loading view above usually, but if loading is false for some reason -->
      </view>

      <!-- Fallback / Error -->
      <view v-else class="p-4 text-center text-red-500">
        未知状态，请刷新重试 ({{ store.state.currentStep }})
      </view>

    </view>
  </view>
</template>

<style lang="scss">
page {
  background-color: #f9fafb;
  height: 100vh;
  overflow: hidden;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-up {
  animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-pulse-slow {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.animate-pulse-slower {
  animation: pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}
</style>
