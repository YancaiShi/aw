<script setup lang="ts">
import { useWorkflowStore } from "@/store";
import StepLayout from "@/components/workflow/step-layout/index.vue";
import BaseButton from "@/components/base/base-button/index.vue";
import BaseIcon from "@/components/base/base-icon/index.vue";

const store = useWorkflowStore();

const handleSelect = async (title: string): Promise<void> => {
  uni.vibrateShort();
  await store.selectTitle(title);
};

const handleRegenerate = async (): Promise<void> => {
  uni.vibrateShort();
  await store.generateTitles();
};

const handleBack = () => {
  uni.vibrateShort();
  store.goBack();
};
</script>

<template>
  <step-layout title="选择标题" subtitle="AI为您构思了3个爆款标题，请选择最满意的一个">
    <template #actions>
      <view class="flex items-center gap-2">
        <view 
          class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          @click="handleBack"
        >
          <base-icon name="arrow-left" :size="14" />
          <span>返回</span>
        </view>
        <view 
          class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 transition-colors cursor-pointer rounded-lg"
          @click="handleRegenerate"
        >
          <base-icon name="arrow-path" :size="14" />
          <span>换一批</span>
        </view>
      </view>
    </template>

    <view class="flex-1 flex flex-col px-5 py-4">
      <view v-if="store.state.titles?.length" class="flex flex-col gap-3">
        <view
          v-for="(item, index) in store.state.titles"
          :key="item.rank"
          class="group relative p-5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:border-blue-500/30 hover:shadow-md hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer animate-slide-in overflow-hidden"
          :style="{ animationDelay: `${index * 100}ms` }"
          @click="handleSelect(item.title)"
        >
          <!-- Rank & Score Header -->
          <view class="flex items-center justify-between mb-3">
            <view class="flex items-center gap-2.5">
              <view
                class="w-6 h-6 flex items-center justify-center rounded-full text-[11px] font-bold text-white shadow-sm"
                :class="
                  item.rank === 1
                    ? 'bg-linear-to-br from-amber-400 to-orange-500'
                    : item.rank === 2
                    ? 'bg-linear-to-br from-slate-400 to-slate-500'
                    : 'bg-linear-to-br from-orange-300 to-amber-400'
                "
              >
                {{ item.rank }}
              </view>
              <view class="px-2 py-0.5 text-[10px] font-semibold text-slate-500 bg-slate-50 dark:bg-slate-800 rounded-md border border-slate-100 dark:border-slate-700">
                {{ item.type }}
              </view>
            </view>
            <view class="flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-full">
              <base-icon name="fire" :size="12" class="text-orange-500" />
              <text>{{ item.score }}</text>
            </view>
          </view>
          
          <!-- Title -->
          <view
            class="text-[17px] font-bold text-slate-800 dark:text-slate-100 leading-snug mb-3 group-hover:text-blue-600 transition-colors pr-8"
          >
            {{ item.title }}
          </view>
          
          <!-- Reason -->
          <view class="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <base-icon name="light-bulb" :size="14" class="text-amber-500 shrink-0 mt-0.5" />
            <text class="opacity-90">{{ item.reason }}</text>
          </view>

          <!-- Selection Indicator (Hover) -->
          <view class="absolute right-0 top-0 bottom-0 w-1.5 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></view>
        </view>
      </view>

      <view v-else class="flex-1 flex items-center justify-center">
        <view class="w-full bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
          <view class="flex flex-col items-center gap-3 text-center">
            <view class="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-slate-400">
              <base-icon name="document-text" :size="20" />
            </view>
            <view>
              <view class="text-sm font-bold text-slate-700 dark:text-slate-300">暂无可选标题</view>
              <view class="text-xs text-slate-400 mt-1">请点击右上角“换一批”重新生成</view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </step-layout>
</template>

<style scoped lang="scss">
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-in {
  animation: slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
</style>
