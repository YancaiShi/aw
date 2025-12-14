<script setup lang="ts">
import { ref } from 'vue';
import { useWorkflowStore } from '@/store';
import StepLayout from '@/components/workflow/StepLayout/index.vue';

const store = useWorkflowStore();
const showReport = ref(false);

const toggleReport = () => {
  uni.vibrateShort();
  showReport.value = !showReport.value;
};

const handleCopy = (): void => {
  uni.vibrateShort();
  if (!store.state.finalResult) return;
  
  uni.setClipboardData({
    data: store.state.finalResult.content,
    success: () => {
      uni.showToast({
        title: 'HTML已复制',
        icon: 'success'
      });
      uni.vibrateShort();
    }
  });
};

const handleRestart = (): void => {
  uni.vibrateShort();
  store.resetState();
};

const handleBack = () => {
  uni.vibrateShort();
  store.goBack();
};

const copyText = (text: string | undefined) => {
  if (!text) return;
  uni.vibrateShort();
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'success' });
    }
  });
};
</script>

<template>
  <StepLayout title="创作完成 🎉">
    <template #actions>
      <button 
        class="px-3 py-1.5 text-xs text-gray-600 bg-gray-100 rounded-lg transition-all active:scale-95"
        @click="handleBack"
      >
        返回修改
      </button>
    </template>

    <!-- AI Report Card -->
    <view 
      v-if="store.state.report" 
      class="mb-4 bg-linear-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-100"
    >
      <view class="flex justify-between items-center" @click="toggleReport">
        <view class="flex items-center">
          <text class="text-lg mr-2">🤖</text>
          <view>
            <view class="text-sm font-bold text-gray-800">AI 审核报告</view>
            <view class="text-xs text-gray-500">点击{{ showReport ? '收起' : '展开' }}详情</view>
          </view>
        </view>
        <view class="flex items-center">
          <view class="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-full shadow-sm">
            {{ store.state.report.score }}分
          </view>
          <text class="ml-2 text-gray-400 transition-transform" :class="showReport ? 'rotate-180' : ''">▼</text>
        </view>
      </view>
      
      <view v-if="showReport" class="mt-4 pt-4 border-t border-purple-100/50">
        <view class="text-sm text-gray-700 mb-3">
          <text class="font-semibold text-purple-600">综合评价：</text>
          {{ store.state.report.evaluation }}
        </view>
        <view class="text-xs text-gray-500">
          <text class="font-semibold text-purple-600">优化项目：</text>
          <view class="mt-2 space-y-1">
            <view v-for="(mod, idx) in store.state.report.modifications" :key="idx" class="flex items-start">
              <text class="text-green-500 mr-2">✓</text>
              <text>{{ mod }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 状态提示 -->
    <view class="flex items-center mb-4">
      <view class="px-2.5 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-md border border-green-200">
        已自动排版
      </view>
      <view class="ml-2 text-xs text-gray-400">可直接复制到公众号</view>
    </view>

    <view class="bg-gray-50 rounded-2xl border border-gray-100 shadow-inner overflow-hidden">
      <view class="p-4">
          <view class="bg-white rounded-xl p-4 shadow-sm mb-4 border border-gray-100">
            <view class="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">标题</view>
            <view class="text-xl font-bold text-gray-900 leading-snug">{{ store.state.finalResult?.title }}</view>
          </view>
          
          <view class="bg-white rounded-xl p-4 shadow-sm mb-4 border border-gray-100">
            <view class="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">摘要</view>
            <view class="text-sm text-gray-600 leading-relaxed text-justify">{{ store.state.finalResult?.digest }}</view>
          </view>

          <view class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <view class="flex justify-between items-center mb-4 border-b border-gray-50 pb-2">
              <view class="text-xs font-bold text-gray-400 uppercase tracking-wider">正文预览</view>
              <view class="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded">HTML格式</view>
            </view>
            <rich-text :nodes="store.state.finalResult?.content" class="text-base text-gray-800 leading-relaxed article-content"></rich-text>
          </view>
      </view>
    </view>

    <template #footer>
      <view class="flex space-x-4">
      <button 
        class="flex-1 py-3.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-semibold shadow-sm active:bg-gray-50 transition-all flex items-center justify-center"
        @click="handleRestart"
      >
        <text class="mr-1">↺</text> 再写一篇
      </button>
        <button 
          class="flex-2 py-3.5 bg-linear-to-r from-green-600 to-green-500 text-white rounded-xl font-bold shadow-lg shadow-green-200 active:shadow-none active:scale-[0.98] transition-all flex items-center justify-center"
          @click="handleCopy"
        >
          <text class="mr-2">📋</text> 复制HTML代码
        </button>
      </view>
    </template>
  </StepLayout>
</template>

<style lang="scss">
/* Global styles needed for rich-text as scoped doesn't apply to v-html/rich-text content easily */
.article-content {
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", Arial, sans-serif;
  color: #333;
  line-height: 1.75;
  font-size: 16px;
  letter-spacing: 0.034em;
  text-align: justify;

  p {
    margin-bottom: 1.5em;
    min-height: 1em;
  }
  
  strong {
    color: #c2463a; /* WeChat highlight red */
    font-weight: bold;
  }
  
  blockquote {
    background-color: #f7f7f7;
    border-left: 4px solid #d1d1d1;
    padding: 12px 10px;
    margin: 20px 0;
    color: #666;
    font-size: 15px;
    line-height: 1.6;
  }

  hr {
    border: none;
    border-top: 1px solid #eee;
    margin: 30px 0;
  }
  
  h3 {
    font-size: 18px;
    font-weight: bold;
    margin-top: 30px;
    margin-bottom: 15px;
    padding-left: 10px;
    border-left: 4px solid #c2463a;
    line-height: 1.4;
  }
}
</style>
