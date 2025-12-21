<script setup lang="ts">
interface Props {
  type?: "primary" | "default" | "outline" | "danger" | "soft" | "text" | "success";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  block?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  type: "primary",
  size: "md",
  disabled: false,
  block: false,
});

const emit = defineEmits<{
  (e: 'click', event: any): void
}>();

const handleClick = (event: any) => {
  if (props.disabled) return;
  // Basic vibration for feedback (can be removed if too aggressive)
  // uni.vibrateShort(); 
  emit('click', event);
};
</script>

<template>
  <view
    class="aw-btn flex items-center justify-center transition-all duration-200 cursor-pointer"
    :class="[
      // Type variants
      props.type === 'primary' ? 'aw-btn-primary' : '',
      props.type === 'success' ? 'aw-btn-success' : '',
      props.type === 'default' ? 'aw-btn-default' : '',
      props.type === 'soft' ? 'aw-btn-soft' : '',
      props.type === 'text' ? 'aw-btn-text' : '',
      props.type === 'danger' ? 'aw-btn-danger' : '',
      props.type === 'outline' ? 'aw-btn-outline' : '',
      
      // Size variants
      props.size === 'sm' ? 'px-3 py-1.5 text-xs rounded-lg' : '',
      props.size === 'md' ? 'px-5 py-2.5 text-sm rounded-xl' : '',
      props.size === 'lg' ? 'px-6 py-3.5 text-base rounded-2xl' : '',
      
      // Block variant
      props.block ? 'w-full' : '',

      // Disabled state
      props.disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.98]'
    ]"
    @click="handleClick"
    @tap="handleClick"
  >
    <slot />
  </view>
</template>

<style scoped>
/* Styles handled by Tailwind */
</style>
