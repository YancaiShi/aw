<script setup lang="ts">
defineProps<{
  title: string;
  subtitle?: string;
}>();
</script>

<template>
  <view class="step-layout">
    <!-- 头部固定 -->
    <view class="shrink-0 p-4">
      <view class="flex items-start justify-between">
        <view>
          <view class="text-xl font-bold text-gray-800">{{ title }}</view>
          <view v-if="subtitle" class="text-xs text-gray-500 mt-1">{{ subtitle }}</view>
        </view>
        <view class="flex shrink-0 ml-3">
          <slot name="actions" />
        </view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="content-area">
       <slot />
    </view>

    <!-- 底部固定 -->
    <view v-if="$slots.footer" class="shrink-0 p-4 pt-0">
      <slot name="footer" />
    </view>
  </view>
</template>

<style scoped>
.step-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: white;
  border-radius: 1rem;
  margin-top: 1rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 0 1rem 1rem 1rem;
}
</style>
