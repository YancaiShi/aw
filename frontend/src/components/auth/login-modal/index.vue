<script setup lang="ts">
import { computed } from 'vue';
import { useUserStore } from '@/store';
import BaseButton from '@/components/base/base-button/index.vue';
import BaseIcon from '@/components/base/base-icon/index.vue';

const emit = defineEmits<{ (e: 'success'): void }>();

const userStore = useUserStore();

const visible = computed(() => userStore.state.loginModalVisible);

const handleClose = () => {
  uni.vibrateShort();
  userStore.setLoginModalVisible(false);
};

const handleLogin = async () => {
  uni.vibrateShort();
  await userStore.login();
  emit('success');
};
</script>

<template>
  <view v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-6 animate-fade-in">
    <!-- Backdrop -->
    <view class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" @click="handleClose"></view>

    <!-- Modal Content -->
    <view class="relative w-full max-w-[320px] bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl shadow-blue-900/20 ring-1 ring-black/5 dark:ring-white/10 animate-scale-up overflow-hidden">
      <!-- Decorative Background Elements -->
      <view class="absolute top-0 left-0 w-full h-32 bg-linear-to-b from-blue-50/80 to-transparent dark:from-blue-900/20 pointer-events-none"></view>
      
      <!-- Icon -->
      <view class="relative mb-6 mx-auto w-16 h-16 rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 transform transition-transform hover:scale-105 duration-300">
        <base-icon name="lock-closed" :size="28" class="text-white" />
      </view>

      <view class="text-center mb-8 relative">
        <view class="text-[20px] font-bold text-slate-900 dark:text-white mb-2 tracking-tight">开启完整体验</view>
        <view class="text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          登录后可保存您的创作历史<br>并解锁更多高级 AI 功能
        </view>
      </view>

      <view class="flex flex-col gap-3 relative">
        <base-button
          type="primary"
          block
          size="lg"
          class="shadow-xl shadow-blue-500/25"
          @click="handleLogin"
        >
          <view class="flex items-center justify-center gap-2">
            <base-icon name="sparkles" :size="18" />
            <span class="font-bold">一键登录</span>
          </view>
        </base-button>
        <base-button
          type="text"
          block
          size="md"
          class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-medium"
          @click="handleClose"
        >
          暂不登录
        </base-button>
      </view>
      
      <view class="mt-8 text-center">
        <text class="text-[10px] text-slate-300 dark:text-slate-600">
          登录即代表同意 <text class="underline decoration-slate-200 dark:decoration-slate-700">用户协议</text> 和 <text class="underline decoration-slate-200 dark:decoration-slate-700">隐私政策</text>
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleUp {
  from { opacity: 0; transform: scale(0.95) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.2s ease-out forwards;
}

.animate-scale-up {
  animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
