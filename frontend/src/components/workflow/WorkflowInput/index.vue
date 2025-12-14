<script setup lang="ts">
import { ref, computed } from "vue";
import { useWorkflowStore } from "@/store";
import StepLayout from "@/components/workflow/StepLayout/index.vue";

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
  if (!localInput.value.trim()) return;

  uni.hideKeyboard();
  uni.vibrateShort();
  store.setInput(localInput.value, activeTab.value);
  await store.startCreation();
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
  <StepLayout title="开始创作">
    <!-- Tabs -->
    <view class="flex p-1.5 bg-gray-100/80 rounded-xl mb-4 border border-gray-100">
      <view
        class="flex-1 py-2.5 text-center text-sm font-semibold rounded-lg transition-all duration-300 ease-out"
        :class="
          activeTab === 'topic'
            ? 'bg-white text-blue-600 shadow-sm scale-[1.02]'
            : 'text-gray-500 hover:text-gray-700'
        "
        @click="switchTab('topic')"
      >
        主题关键词
      </view>
      <view
        class="flex-1 py-2.5 text-center text-sm font-semibold rounded-lg transition-all duration-300 ease-out"
        :class="
          activeTab === 'article'
            ? 'bg-white text-blue-600 shadow-sm scale-[1.02]'
            : 'text-gray-500 hover:text-gray-700'
        "
        @click="switchTab('article')"
      >
        参考原文
      </view>
    </view>

    <!-- Input Area -->
    <view class="flex-1 flex flex-col relative">
      <view class="flex justify-between items-center mb-3 ml-1">
        <view class="text-sm text-gray-500 flex items-center">
          <text class="mr-2">{{ activeTab === "topic" ? "✍️" : "📄" }}</text>
          {{ activeTab === "topic" ? "输入创作主题" : "粘贴参考文章" }}
        </view>
        <view class="flex space-x-3">
          <view
            v-if="activeTab === 'topic' && !localInput"
            class="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-md active:opacity-70 transition-colors hover:bg-purple-100"
            @click="handleRandom"
          >
            🎲 随机示例
          </view>
          <view
            class="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md active:opacity-70 transition-colors hover:bg-blue-100"
            @click="handlePaste"
          >
            粘贴
          </view>
          <view
            class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md active:opacity-70 transition-colors hover:bg-gray-200"
            @click="handleClear"
            v-if="localInput"
          >
            清空
          </view>
        </view>
      </view>

      <view class="textarea-wrapper relative">
        <textarea
          v-model="localInput"
          class="w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-base leading-relaxed focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100/50 transition-all duration-300 outline-none resize-none min-h-[200px]"
          :placeholder="
            activeTab === 'topic'
              ? '例如：\n中年危机、回乡见闻、职场生存...\n\n（支持输入多个关键词，用空格分隔）'
              : '请粘贴文章完整内容...'
          "
          maxlength="-1"
        />
        <view class="absolute bottom-3 right-3 text-xs text-gray-400 pointer-events-none">
          {{ charCount }} 字
        </view>
      </view>
    </view>

    <!-- Submit Button -->
    <template #footer>
      <button
        class="w-full py-3.5 bg-linear-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-200 active:shadow-none active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center space-x-2"
        :disabled="!localInput.trim()"
        @click="handleSubmit"
      >
        <text>开始创作</text>
        <text class="text-xl">✨</text>
      </button>
    </template>
  </StepLayout>
</template>

<style scoped lang="scss">
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}

.textarea-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.textarea-wrapper textarea {
  flex: 1;
  min-height: 120px;
}
</style>
