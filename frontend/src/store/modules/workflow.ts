import { defineStore } from 'pinia';
import { reactive, computed } from 'vue';
import { workflowService } from '@/services/workflow';

// Types
export type InputType = 'topic' | 'article';
export type WorkflowStep = 'input' | 'creating' | 'title-selection' | 'processing' | 'result';

export interface TitleCandidate {
  rank: number;
  title: string;
  type: string;
  score: number;
  reason: string;
}

export interface ArticleDraft {
  digest: string;
  content: string;
}

export interface FinalResult {
  title: string;
  digest: string;
  content: string; // HTML
}

export interface AnalysisReport {
  score: number;
  evaluation: string;
  modifications: string[];
}

export interface WorkflowState {
  input: string;
  inputType: InputType;
  currentStep: WorkflowStep;
  draft: ArticleDraft | null;
  titles: TitleCandidate[];
  selectedTitle: string | null;
  finalResult: FinalResult | null;
  report: AnalysisReport | null;
  isLoading: boolean;
  loadingMessage: string;
}

// Factory function for initial state
const createInitialState = (): WorkflowState => ({
  input: '',
  inputType: 'topic',
  currentStep: 'input',
  draft: null,
  titles: [],
  selectedTitle: null,
  finalResult: null,
  report: null,
  isLoading: false,
  loadingMessage: '',
});

export const useWorkflowStore = defineStore('workflow', () => {
  // State
  const state = reactive<WorkflowState>(createInitialState());

  // Getters
  const isInputValid = computed(() => !!state.input.trim());
  const hasTitles = computed(() => state.titles.length > 0);
  const hasResult = computed(() => !!state.finalResult);

  // Actions
  const resetState = (): void => {
    Object.assign(state, createInitialState());
  };

  const setInput = (value: string, type: InputType): void => {
    state.input = value;
    state.inputType = type;
  };

  const setLoading = (loading: boolean, message: string = ''): void => {
    state.isLoading = loading;
    state.loadingMessage = message;
  };

  const setStep = (step: WorkflowStep): void => {
    state.currentStep = step;
  };

  // Business Actions (Mocking API calls for now)
  
  /**
   * Step 1: Generate Draft
   * Returns true if successful, false if interrupted or failed
   */
  const createDraft = async (): Promise<boolean> => {
    setLoading(true, '正在根据您的输入进行创作...');
    setStep('creating');

    try {
      const draft = await workflowService.createDraft(state.input, state.inputType);
      
      if (state.currentStep !== 'creating') return false;

      state.draft = draft;
      return true;
    } catch (error) {
      console.error('Draft creation failed:', error);
      uni.showToast({ title: '生成初稿失败，请重试', icon: 'none' });
      setLoading(false);
      setStep('input');
      return false;
    }
  };

  /**
   * Step 2: Generate Titles
   * Returns true if successful, false if interrupted or failed
   */
  const generateTitles = async (): Promise<boolean> => {
    if (!state.draft) return false;
    
    setLoading(true, '正在为您构思爆款标题...');
    setStep('creating');
    
    try {
      const titles = await workflowService.generateTitles(state.draft);
      
      if (state.currentStep !== 'creating') return false;

      state.titles = titles;
      setLoading(false);
      setStep('title-selection');
      return true;
    } catch (error) {
      console.error('Title generation failed:', error);
      uni.showToast({ title: '生成标题失败，请重试', icon: 'none' });
      setLoading(false);
      if (state.titles.length > 0) {
        setStep('title-selection');
      } else {
        setStep('input');
      }
      return false;
    }
  };

  /**
   * Orchestrator: Run the full creation flow
   */
  const startCreation = async (): Promise<void> => {
    if (!state.input.trim()) return;

    // 1. Create Draft
    const draftSuccess = await createDraft();
    if (!draftSuccess) return; // Exit if failed or interrupted

    // 2. Generate Titles
    const titleSuccess = await generateTitles();
    if (!titleSuccess) return; // Exit if failed or interrupted

    // Success: Move to next step
    setLoading(false);
    setStep('title-selection');
  };

  const selectTitle = async (title: string): Promise<void> => {
    state.selectedTitle = title;
    
    setLoading(true, '正在审校、改稿并排版...');
    setStep('processing');

    try {
      const { result, report } = await workflowService.processArticle(title, state.draft!);
      
      if (state.currentStep !== 'processing') return;

      state.finalResult = result;
      state.report = report;
      setLoading(false);
      setStep('result');
    } catch (error) {
      console.error('Processing failed:', error);
      uni.showToast({ title: '排版失败，请重试', icon: 'none' });
      setLoading(false);
      setStep('title-selection');
    }
  };
  
  const goBack = (): void => {
    if (state.currentStep === 'title-selection') {
      state.currentStep = 'input';
      state.titles = [];
      state.draft = null;
    } else if (state.currentStep === 'result') {
      state.currentStep = 'title-selection';
      state.finalResult = null;
      state.report = null;
    }
  };

  return {
    state,
    isInputValid,
    hasTitles,
    hasResult,
    resetState,
    setInput,
    createDraft,    // Exporting granular actions if needed individually
    generateTitles, // Exporting granular actions if needed individually
    startCreation,
    selectTitle,
    goBack,
  };
});
