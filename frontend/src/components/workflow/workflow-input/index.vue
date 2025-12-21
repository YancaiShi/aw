<script setup lang="ts">
import { ref, computed } from "vue";
import { useWorkflowStore } from "@/store";
import StepLayout from "@/components/workflow/step-layout/index.vue";
import BaseButton from "@/components/base/base-button/index.vue";
import BaseIcon from "@/components/base/base-icon/index.vue";

const store = useWorkflowStore();
const localInput = ref(store.state.input);
const activeTab = ref<"topic" | "article">(store.state.inputType);

const charCount = computed(() => localInput.value.length);

const switchTab = (tab: "topic" | "article") => {
  if (activeTab.value !== tab) {
    activeTab.value = tab;
    uni.vibrateShort();
  }
};

const handleSubmit = async (): Promise<void> => {
  if (!localInput.value.trim()) {
    uni.showToast({ title: '请输入内容', icon: 'none' });
    return;
  }

  try {
    uni.hideKeyboard();
  } catch (e) {
    // ignore
  }

  try {
    uni.vibrateShort();
  } catch (e) {
    // ignore
  }

  // Sync to store
  store.setInput(localInput.value, activeTab.value);
  
  try {
    // Loading is handled by store state/overlay in index.vue, 
    // but we can show a quick toast or just let the overlay take over
    await store.startCreation();
  } catch (e) {
    console.error('Start creation error:', e);
    uni.showToast({ title: '启动失败，请重试', icon: 'none' });
  }
};

const handleClear = () => {
  uni.vibrateShort();
  uni.showModal({
    title: "确认清空",
    content: "确定要清空所有内容吗？",
    success: (res) => {
      if (res.confirm) {
        localInput.value = "";
        uni.vibrateShort();
      }
    },
  });
};

const handlePaste = () => {
  uni.vibrateShort();
  uni.getClipboardData({
    success: (res) => {
      if (res.data) {
        localInput.value += res.data;
        uni.showToast({ title: "已粘贴", icon: "none" });
        uni.vibrateShort();
      }
    },
  });
};

const handleRandom = () => {
  const topics = [
    "中年危机与职场生存",
    "当代年轻人的社交恐惧",
    "小县城的变迁与乡愁",
    "数字化时代的独处",
    "极简生活：断舍离的哲学",
    "被算法裹挟的日常生活",
    "30岁后的理财焦虑",
    "远嫁女儿的春节",
  ];
  uni.vibrateShort();
  localInput.value = topics[Math.floor(Math.random() * topics.length)];
};
</script>

<template>
  <step-layout title="开始创作" subtitle="输入主题关键词或粘贴参考文章，AI为您生成爆款内容">
    <view class="flex-1 min-h-0 flex flex-col px-5 py-4">
      <!-- Segmented Control -->
      <view class="grid grid-cols-2 gap-1 p-1.5 aw-surface-2 rounded-2xl mb-6">
        <view
          class="flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ease-out cursor-pointer"
          :class="
            activeTab === 'topic'
              ? 'aw-surface aw-text shadow-[0_2px_8px_rgba(0,0,0,0.04)] ring-1 ring-black/5 dark:ring-white/5'
              : 'aw-text-muted hover:text-slate-600 dark:hover:text-slate-300'
          "
          @click="switchTab('topic')"
        >
          <base-icon name="pencil-square" :size="18" :class="activeTab === 'topic' ? 'text-blue-600' : 'aw-text-muted'" />
          主题关键词
        </view>
        <view
          class="flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ease-out cursor-pointer"
          :class="
            activeTab === 'article'
              ? 'aw-surface aw-text shadow-[0_2px_8px_rgba(0,0,0,0.04)] ring-1 ring-black/5 dark:ring-white/5'
              : 'aw-text-muted hover:text-slate-600 dark:hover:text-slate-300'
          "
          @click="switchTab('article')"
        >
          <base-icon name="document-text" :size="18" :class="activeTab === 'article' ? 'text-blue-600' : 'aw-text-muted'" />
          参考原文
        </view>
      </view>

      <!-- Input Area Container -->
      <view class="flex-1 min-h-0 flex flex-col relative group">
        <!-- Intelligent Toolbar -->
        <view class="flex justify-between items-end mb-3 px-1">
          <view class="flex flex-col gap-1">
            <text class="text-xs font-semibold aw-text-muted opacity-80 uppercase tracking-wider">
              {{ activeTab === "topic" ? "创作主题" : "参考内容" }}
            </text>
          </view>
          
          <view class="flex items-center gap-2">
            <view
              v-if="activeTab === 'topic' && !localInput"
              class="group/btn flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold cursor-pointer active:scale-95 transition-all"
              @click="handleRandom"
            >
              <base-icon name="sparkles" :size="14" />
              <span>随机灵感</span>
            </view>
            
            <view
              class="flex items-center gap-1.5 px-3 py-1.5 aw-surface-2 aw-text-muted hover:text-slate-900 dark:hover:text-slate-200 rounded-lg text-xs font-semibold cursor-pointer active:scale-95 transition-all"
              @click="handlePaste"
            >
              <base-icon name="clipboard-document" :size="14" />
              <span>粘贴</span>
            </view>
            
            <view
              v-if="localInput"
              class="flex items-center gap-1.5 px-3 py-1.5 aw-surface-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold cursor-pointer active:scale-95 transition-all"
              @click="handleClear"
            >
              <base-icon name="trash" :size="14" />
              <span>清空</span>
            </view>
          </view>
        </view>

        <!-- Main Input -->
        <view class="textarea-wrapper relative flex-1 min-h-0 mb-4">
          <textarea
            v-model="localInput"
            class="h-full p-5 aw-surface border-0 ring-1 ring-slate-200 dark:ring-slate-800 rounded-2xl text-[15px] leading-7 aw-text aw-placeholder-muted shadow-sm focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 outline-none resize-none"
            :placeholder="
              activeTab === 'topic'
                ? '输入您想创作的主题关键词...\n例如：中年危机、职场生存、回乡见闻'
                : '请粘贴需要参考的文章完整内容...'
            "
            maxlength="-1"
            :cursor-spacing="20"
          />
          <!-- Character Count -->
          <view 
            class="absolute bottom-4 right-4 text-[10px] font-medium text-slate-400 dark:text-slate-500 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-100 dark:border-slate-800 transition-opacity duration-200"
            :class="localInput ? 'opacity-100' : 'opacity-0'"
          >
            {{ charCount }} 字
          </view>
        </view>

        <!-- Submit Buttons -->
        <view class="flex flex-col gap-2 pb-6 relative z-[100]">
          <view
            class="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl transition-all duration-200 shadow-lg shadow-blue-500/20 relative z-50"
            :class="localInput.length > 0 ? 'bg-blue-600 active:scale-[0.98]' : 'bg-slate-300 opacity-50 cursor-not-allowed'"
            @click="handleSubmit"
            @tap="handleSubmit"
          >
            <text class="font-semibold text-[15px] text-white">开始创作</text>
            <base-icon name="arrow-right" :size="18" class="text-white" />
          </view>
        </view>
      </view>
    </view>
  </step-layout>
</template>

<style scoped lang="scss">
.textarea-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  /* Ensure a minimum height for the textarea container */
  min-height: 240rpx;
}
</style>
