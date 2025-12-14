import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import { UnifiedViteWeappTailwindcssPlugin } from "weapp-tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  css: {
    postcss: path.resolve(__dirname, "postcss.config.js"),
  },
  plugins: [
    uni(),
    // weapp-tailwindcss: 使 Tailwind 风格原子类在小程序端可用
    UnifiedViteWeappTailwindcssPlugin({
      cssEntries: [path.resolve(__dirname, "src/tailwind.weapp.css")],
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
