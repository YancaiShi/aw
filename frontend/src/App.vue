<script setup lang="ts">
import { computed } from "vue";
import { useAppStore } from "@/store";

const appStore = useAppStore();
const theme = computed(() => appStore.theme);
</script>

<template>
  <view class="app-root aw-bg aw-text" :data-theme="theme">
    <!-- UniApp injects pages here -->
    <slot />
  </view>
</template>

<style lang="scss">
/* Global Styles */
.app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
