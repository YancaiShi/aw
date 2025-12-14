<script setup lang="ts">
import { computed } from "vue";
import { useAppStore } from "@/store";

const appStore = useAppStore();

const themeText = computed(() =>
  appStore.theme === "light" ? "当前主题：浅色" : "当前主题：深色"
);

function onToggleTheme() {
  appStore.toggleTheme();
}
</script>

<template>
  <view class="page">
    <view class="title">UniApp Vue3 + Pinia + TS Starter</view>
    <view class="desc">这是首页示例，演示 Pinia 和组合式 API 的基本用法。</view>

    <view class="card mt-3 border border-red-500 ">
      <view class="info">{{ themeText }}</view>
      <button class="btn" @click="onToggleTheme">切换主题</button>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx;
  background: #f5f5f5;
}

.title {
  font-size: 40rpx;
  font-weight: 600;
  margin-bottom: 16rpx;
}

.desc {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 32rpx;
}

.card {
  padding: 32rpx;
  border-radius: 16rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.info {
  margin-bottom: 24rpx;
  font-size: 28rpx;
}

.btn {
  width: 100%;
}
</style>
