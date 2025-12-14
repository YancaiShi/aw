<script setup lang="ts">
import { useWorkflowStore } from "@/store";
import StepLayout from "@/components/workflow/StepLayout/index.vue";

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
  <StepLayout title="选择标题" subtitle="3选1，点击即可选择">
    <template #actions>
      <view class="flex items-center gap-4">
        <view
          class="px-3 py-1.5 text-xs text-gray-500 active:text-gray-700"
          @click="handleBack"
        >
          返回
        </view>
        <view
          class="px-3 py-1.5 text-xs text-blue-600 bg-blue-50 rounded-full active:bg-blue-100"
          @click="handleRegenerate"
        >
          换一批
        </view>
      </view>
    </template>

    <scroll-view scroll-y class="scroll-container" :show-scrollbar="true">
      <view class="flex flex-col gap-3">
        <view
          v-for="(item, index) in store.state.titles"
          :key="item.rank"
          class="relative p-4 bg-white rounded-xl border border-gray-100 active:bg-blue-50 transition-colors duration-150 animate-slide-in"
          :style="{ animationDelay: `${index * 80}ms` }"
          @click="handleSelect(item.title)"
        >
          <view class="flex items-center gap-2 mb-2">
            <view
              class="w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold text-white"
              :class="
                item.rank === 1
                  ? 'bg-amber-500'
                  : item.rank === 2
                  ? 'bg-gray-400'
                  : 'bg-orange-400'
              "
            >
              {{ item.rank }}
            </view>
            <text class="text-xs text-gray-400">{{ item.type }}</text>
            <text class="text-xs text-orange-500 ml-auto"
              >{{ item.score }}分</text
            >
          </view>
          <view
            class="text-sm font-semibold text-gray-800 leading-relaxed mb-2"
          >
            {{ item.title }}
          </view>
          <view class="text-xs text-gray-400 leading-relaxed">
            {{ item.reason }}
          </view>
        </view>
      </view>
    </scroll-view>
  </StepLayout>
</template>

<style scoped lang="scss">
.scroll-container {
  height: 602rpx;
}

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
  animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
</style>
