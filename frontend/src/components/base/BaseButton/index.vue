<script setup lang="ts">
interface Props {
  type?: "primary" | "default";
}

const props = withDefaults(defineProps<Props>(), {
  type: "primary",
});
</script>

<template>
  <button
    class="base-button"
    :class="[`base-button--${props.type}`]"
  >
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.base-button {
  padding: 20rpx 32rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
}

.base-button--primary {
  background: #007aff;
  color: #fff;
}

.base-button--default {
  background: #f0f0f0;
  color: #333;
}
</style>
