<script setup lang="ts">
import { ref } from 'vue';
import { useWorkflowStore } from '@/store';
import StepLayout from '@/components/workflow/step-layout/index.vue';
import BaseButton from '@/components/base/base-button/index.vue';
import BaseIcon from '@/components/base/base-icon/index.vue';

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
  <step-layout title="创作完成" subtitle="您的爆款文章已生成，支持一键复制">
    <template #actions>
      <view 
        class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        @click="handleBack"
      >
        <base-icon name="arrow-left" :size="14" />
        <span>返回修改</span>
      </view>
    </template>

    <view class="flex-1 min-h-0 flex flex-col px-5 py-4">
      <!-- AI Report Card -->
      <view 
        v-if="store.state.report" 
        class="mb-6 bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-blue-900/30 shadow-[0_4px_20px_rgba(37,99,235,0.06)] overflow-hidden transition-all duration-300"
      >
        <view 
          class="p-5 flex justify-between items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors" 
          @click="toggleReport"
        >
          <view class="flex items-center gap-4">
            <view class="relative">
              <view class="w-12 h-12 rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <base-icon name="sparkles" :size="22" />
              </view>
              <view class="absolute -bottom-1 -right-1 w-5 h-5 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
                <view class="w-3.5 h-3.5 bg-green-500 rounded-full ring-2 ring-white dark:ring-slate-900"></view>
              </view>
            </view>
            <view>
              <view class="text-[15px] font-bold text-slate-800 dark:text-slate-100 tracking-tight">作品优化报告</view>
              <view class="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                AI 已完成深度润色与排版
              </view>
            </view>
          </view>
          
          <view class="flex items-center gap-4">
            <view class="flex flex-col items-end">
              <view class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">质量评分</view>
              <view class="text-2xl font-black text-slate-800 dark:text-slate-100 leading-none mt-0.5 tracking-tight">
                {{ store.state.report.score }}
              </view>
            </view>
            <view 
              class="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center transition-transform duration-300 text-slate-500"
              :class="showReport ? 'rotate-180 bg-blue-50 text-blue-600' : ''"
            >
              <base-icon name="chevron-down" :size="16" />
            </view>
          </view>
        </view>
        
        <view v-if="showReport" class="px-5 pb-6 pt-0 animate-fade-in-down">
          <view class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
            <text class="font-bold text-slate-800 dark:text-slate-200 mr-1">综合评价：</text>
            {{ store.state.report.evaluation }}
          </view>
          
          <view>
            <view class="flex items-center gap-2 mb-3 px-1">
              <base-icon name="adjustments-horizontal" :size="14" class="text-blue-500" />
              <text class="text-xs font-bold text-slate-800 dark:text-slate-200">优化细节</text>
            </view>
            <view class="space-y-3">
              <view v-for="(mod, idx) in store.state.report.modifications" :key="idx" class="flex gap-3 text-[13px] text-slate-600 dark:text-slate-400 group px-1">
                <view class="shrink-0 w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shadow-[0_0_8px_rgba(96,165,250,0.6)]"></view>
                <text class="leading-relaxed">{{ mod }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- Status Bar & Actions -->
      <view class="flex items-center justify-between mb-4 px-1">
        <view class="flex items-center gap-2">
          <view class="flex items-center gap-1.5 px-3 py-1 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 rounded-full">
            <base-icon name="check-circle" :size="12" class="text-green-600 dark:text-green-400" />
            <text class="text-[11px] font-bold text-green-700 dark:text-green-400">排版已优化</text>
          </view>
          <text class="text-[10px] font-medium text-slate-400">适配公众号/头条格式</text>
        </view>
        
        <view 
          class="flex items-center gap-1.5 px-2 py-1 text-blue-600 hover:text-blue-700 cursor-pointer active:scale-95 transition-transform"
          @click="handleCopy"
        >
          <base-icon name="clipboard-document" :size="14" />
          <span class="text-xs font-bold">复制全文</span>
        </view>
      </view>

      <!-- Content Preview -->
      <view v-if="store.state.finalResult" class="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mb-8">
        <view class="p-8">
            <!-- Title -->
            <view class="mb-8">
              <view class="text-[22px] font-black text-slate-900 dark:text-white leading-[1.4] tracking-tight select-text">
                {{ store.state.finalResult?.title }}
              </view>
            </view>
            
            <!-- Digest -->
            <view class="mb-8 relative pl-5 py-1">
              <view class="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-full opacity-100 shadow-[0_0_10px_rgba(59,130,246,0.3)]"></view>
              <view class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed text-justify italic select-text font-medium">
                {{ store.state.finalResult?.digest }}
              </view>
            </view>

            <!-- Content -->
            <view>
              <rich-text :nodes="store.state.finalResult?.content" class="text-base leading-relaxed article-content select-text"></rich-text>
            </view>
        </view>
      </view>

      <view v-else class="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 mb-8">
        <view class="flex flex-col items-center gap-3 text-center">
          <view class="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-slate-400">
            <base-icon name="document-text" :size="20" />
          </view>
          <view>
            <view class="text-sm font-bold text-slate-700 dark:text-slate-300">暂无生成结果</view>
            <view class="text-xs text-slate-400 mt-1">请返回上一步重新生成</view>
          </view>
        </view>
      </view>
    </view>

    <template #footer>
      <view class="flex items-center gap-4">
        <base-button 
          type="default"
          size="lg"
          class="flex-[0.8]"
          @click="handleRestart"
        >
          <view class="flex items-center justify-center gap-2">
            <base-icon name="arrow-path" :size="18" />
            <span class="font-bold">重写</span>
          </view>
        </base-button>
        <base-button 
          type="primary"
          size="lg"
          class="flex-[1.5] shadow-xl shadow-blue-500/20"
          @click="handleCopy"
        >
          <view class="flex items-center justify-center gap-2">
            <base-icon name="document-duplicate" :size="18" />
            <span class="font-bold">一键复制文章</span>
          </view>
        </base-button>
      </view>
    </template>
  </step-layout>
</template>

<style lang="scss">
@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-down {
  animation: fadeInDown 0.3s ease-out forwards;
}

/* Global styles needed for rich-text as scoped doesn't apply to v-html/rich-text content easily */
.article-content {
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", Arial, sans-serif;
  color: var(--aw-text, #334155); /* slate-700 */
  line-height: 1.8;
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
    background-color: var(--aw-surface-2, #f8fafc); /* slate-50 */
    border-left: 4px solid rgba(148, 163, 184, 0.6); /* slate-300 */
    padding: 12px 16px;
    margin: 20px 0;
    color: var(--aw-text-muted, #64748b); /* slate-500 */
    font-size: 15px;
    line-height: 1.6;
    border-radius: 0 4px 4px 0;
  }

  hr {
    border: none;
    border-top: 1px solid var(--aw-border, #e2e8f0); /* slate-200 */
    margin: 30px 0;
  }
  
  h3 {
    font-size: 18px;
    font-weight: bold;
    color: var(--aw-text, #1e293b); /* slate-800 */
    margin-top: 30px;
    margin-bottom: 15px;
    padding-left: 12px;
    border-left: 4px solid #c2463a;
    line-height: 1.4;
  }
}
</style>
