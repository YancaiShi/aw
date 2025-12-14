import { ref } from "vue";
import { defineStore } from "pinia";

type Theme = "light" | "dark";

export const useAppStore = defineStore("app", () => {
  const theme = ref<Theme>("light");

  const toggleTheme = (): void => {
    theme.value = theme.value === "light" ? "dark" : "light";
  };

  return {
    theme,
    toggleTheme,
  };
});
