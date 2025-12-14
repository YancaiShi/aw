# 前端工程集成规范（Vue 3 + Pinia + uni-app）

适用于本项目的前端工程集成约定，包括 Pinia、环境变量、UI 框架以及全局插件/工具。

---

## 一、Pinia 集成约定

- **安装与启用**
  - 统一在项目入口创建并挂载 Pinia：
    - `src/main.ts`（H5）或 `src/main.ts` / `main.js`（根据 uni-app 模板实际情况）中：
      - 创建 Pinia 实例并挂载到应用。
  - Store 目录统一为：`src/store`。

- **入口示例（仅规范示例，具体以实际模板为准）**

```ts
import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

export const createApp = () => {
  const app = createSSRApp(App)
  const pinia = createPinia()

  app.use(pinia)

  return {
    app,
  }
}
```

- **Store 目录组织**
  - 按业务模块拆分：
    - `src/store/user.ts`
    - `src/store/app.ts`
    - `src/store/permission.ts` 等。
  - 复杂模块可使用目录：
    - `src/store/user/index.ts`
    - `src/store/user/types.ts` 等。

---

## 二、环境变量规范

- **文件划分（参考 Vite / uni-app 约定）**
  - 开发环境：`.env.development`
  - 生产环境：`.env.production`
  - 测试 / 预发等：`.env.staging`、`.env.test` 等（按需增加）。

- **命名约定**
  - 所有业务可访问的环境变量统一使用：
    - `VITE_` 前缀（Vite 约定）：如 `VITE_API_BASE_URL`、`VITE_APP_TITLE`。
  - 变量命名使用全大写 + 下划线：
    - 如：`VITE_API_BASE_URL`、`VITE_ENABLE_MOCK`。

- **使用方式**

```ts
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
const enableMock = import.meta.env.VITE_ENABLE_MOCK === 'true'
```

- 禁止在代码中硬编码与环境强相关的地址或开关：
  - ❌ `const apiBaseUrl = 'https://prod.xxx.com/api'`
  - ✅ 使用环境变量：`import.meta.env.VITE_API_BASE_URL`。

- **配置管理建议**
  - 统一在 `src/config/env.ts` 或类似文件中对环境变量进行二次封装：
    - 负责解析、类型转换和默认值处理。
    - 业务代码只从该配置模块读取，避免到处散落 `import.meta.env`。

---

## 三、UI 框架集成规范

- **框架选择**
  - uni-app 场景下推荐优先使用官方或成熟生态组件库（如 `uni-ui` 等），结合项目实际选型。
  - 选型后需在团队内达成共识，不得在同一项目中混用多个大型 UI 框架。

- **统一注册与按需使用**
  - 全局通用组件：在入口或 `src/plugins/ui.ts` 中统一注册：
    - 如：消息提示、对话框服务等。
  - 单页面/业务组件：尽量采用“按需引入”方案，避免一次性全量注册导致包体膨胀。

- **样式与主题**
  - UI 框架提供的主题变量、暗色模式等能力，如需使用，应统一在 `src/styles` 或配置文件中集中管理。
  - 自定义主题或覆盖样式时：
    - 优先使用官方提供的变量/定制方式。
    - 避免在业务组件内部大量 `!important` 覆盖 UI 框架样式。

---

## 四、全局通用插件与工具集成

- **HTTP 请求库**
  - 统一封装请求层，例如：
    - `src/utils/request.ts` 或 `src/api/request.ts`。
  - 在该层处理：
    - 基础 URL（使用环境变量）。
    - 请求/响应拦截器。
    - 全局错误处理（结合 UI 框架的消息组件）。

- **国际化（可选）**
  - 如使用 `vue-i18n`：
    - 统一在入口挂载。
    - 语言包放在 `src/locales` 目录，按模块拆分。

- **图标方案（可选）**
  - 统一使用 SVG 图标或项目约定的图标方案：
    - 如：`src/icons` + 自动注册。
  - 避免在项目中混用多种图标来源（本地 PNG、在线 iconfont、多套 SVG 等），降低维护成本。

---

## 五、原子化 CSS 规范（小程序端）

### 5.1 选型结论

- 小程序端统一采用 **Tailwind 风格 + `weapp-tailwindcss`** 方案：
  - 尽量保留你熟悉的 Tailwind 写法（如 `flex items-center text-sm`）。
  - 通过构建阶段转换，兼容微信小程序等平台受限的选择器能力。

> 如无特别说明，小程序页面/组件中的原子类写法，默认以 Tailwind 语义为准。

### 5.2 使用约定

- **类名风格**
  - 保持 Tailwind 一贯风格：
    - 布局：`flex`、`items-center`、`justify-between`、`flex-col` 等。
    - 间距：`px-4`、`py-2`、`mt-2`、`space-y-2` 等。
    - 文字：`text-xs`、`text-sm`、`font-medium`、`text-gray-700` 等。
    - 圆角 / 阴影：`rounded`、`rounded-lg`、`shadow` 等。

- **命名与封装**
  - 复杂、跨页面复用的组合样式，可以抽象为组件，而不是无限堆叠类名：
    - ✅ 建一个 `BaseCard` / `BaseButton` 组件内部使用原子类。
    - ❌ 在每个页面重复一长串完全相同的类名。

### 5.3 集成大纲（概览）

> 具体配置视最终构建链（uni-app + Vite 版本等）略有差异，这里只给出方向性约定，真正落地时需要结合工程配置文件实现。

- **依赖安装（以 pnpm 为例）**
  - 在前端工程根目录执行：

```bash
pnpm add -D tailwindcss postcss autoprefixer weapp-tailwindcss
```

- **Tailwind 配置**
  - 在项目根目录创建 `tailwind.config.cjs`（或等价文件）：
    - 配置 `content` 指向 `.vue` / `.nvue` / `.wxml` 等模板文件。
    - 根据需要扩展主题（颜色、spacing、fontSize 等）。

- **构建集成（Vite + uni-app）**
  - 在 `vite.config.ts` 中引入插件：

```ts
import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import { UnifiedViteWeappTailwindcssPlugin } from "weapp-tailwindcss/vite";

export default defineConfig({
  plugins: [
    uni(),
    UnifiedViteWeappTailwindcssPlugin(),
  ],
});
```

  - 构建小程序目标（如 `pnpm dev:mp-weixin` / `pnpm build:mp-weixin`）时，插件会自动处理原子类到小程序可识别样式的转换。

- **样式注入**
  - 在小程序端入口样式中引入经过处理后的 Tailwind 样式文件，确保所有页面可用：
    - 如在 `app.wxss` 或 uni-app 对应全局样式中引入生成的 CSS。

### 5.4 约束与注意事项

- **谨慎使用复杂组合选择器**
  - 避免依赖后代选择器、伪类等在小程序中不完全支持的特性，尽量全部以类名表达。

- **避免行内样式**
  - 能用原子类解决的样式，不在标签上写 `style="..."`。
  - 行内样式仅在动态、极少数场景下作为补充（如运行时计算宽高）。

- **调试方式**
  - 小程序端排查样式优先对照生成后的 CSS 与转换后的类名，而不是直接对比 Web 版 Tailwind。

