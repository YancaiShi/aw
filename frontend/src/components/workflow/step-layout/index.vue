<script setup lang="ts">
defineProps<{
  title: string;
  subtitle?: string;
}>();
</script>

<template>
  <view class="step-layout flex flex-col h-full min-h-0 aw-bg overflow-hidden">
    <!-- Header -->
    <view class="shrink-0 px-6 py-4 aw-surface z-10" style="padding-top: calc(1rem + env(safe-area-inset-top));">
      <view class="flex items-start justify-between">
        <view class="max-w-[85%]">
          <view class="text-[22px] font-bold aw-text tracking-tight leading-snug">{{ title }}</view>
          <view v-if="subtitle" class="text-[13px] aw-text-muted mt-1 leading-relaxed opacity-80">{{ subtitle }}</view>
        </view>
        <view class="flex shrink-0 ml-4 items-center">
          <slot name="actions" />
        </view>
      </view>
    </view>

    <!-- Content -->
    <view class="content-area flex-1 min-h-0 flex flex-col overflow-y-auto p-0 scroll-smooth aw-bg relative">
       <slot />
    </view>

    <!-- Footer -->
    <view v-if="$slots.footer" class="shrink-0 px-6 py-4 aw-surface z-10 shadow-[0_-4px_24px_rgba(0,0,0,0.03)] dark:shadow-none" style="padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));">
      <slot name="footer" />
    </view>
  </view>
</template>

<style scoped>
/* No extra styles needed, using utility classes */
</style>
