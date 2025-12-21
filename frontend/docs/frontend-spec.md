# Vue 3 通用前端开发规范

适用于基于 Vue 3 + Composition API + Pinia 的中大型前端项目，可作为团队基础开发规范使用。

---

## 一、状态管理规范：`reactive` / `ref`

### 1.1 使用原则

- **优先使用 `reactive` 管理对象和数组**
  - 适用场景：表单数据、查询条件、列表、UI 状态集合等。
  - 目的：减少零散变量，状态集中、结构清晰，便于维护。

- **`ref` 用于基础类型和引用**
  - 适用场景：简单标量状态（计数、开关）、DOM/组件引用、需要单独传递的值。
  - 示例：
    - `const loading = ref(false)`
    - `const dialogVisible = ref(false)`
    - `const formRef = ref<FormInstance>()`

### 1.2 `reactive` 初始态与重置

- 必须保证 `reactive` 状态可以方便重置到初始态：
  - 采用“工厂函数 + `Object.assign`”模式：
    - 定义 `createInitialState` 返回一个新对象作为初始状态。
    - 使用 `Object.assign(state, createInitialState())` 实现重置。
- **禁止** 直接 `state = xxx` 替换整个 `reactive` 对象，避免破坏响应式。

### 1.3 使用注意事项

- 模板中禁止对 `reactive` 解构赋值，统一使用 `state.xxx` 访问。
- 组件内状态尽量保持内聚，避免滥用全局状态。
- 对外暴露状态时，只暴露必要字段，避免外部随意修改内部实现细节。

---

## 二、Pinia 状态管理规范

### 2.1 基础要求

- 全局状态统一使用 **Pinia** 管理，不再新增 Vuex 等其他全局状态方案。
- 所有 Store 均使用 **组合式 API 写法（`defineStore` + setup 形式）**：
  - 统一使用：

    ```ts
    export const useUserStore = defineStore('user', () => {
      // state + getters + actions
      return { }
    })
    ```

  - 禁用传统 options 写法（`state/getters/actions` 分开写的对象式）。

### 2.2 Store 内状态定义

- **状态（state）**
  - 对象 / 数组优先用 `reactive`，基础类型使用 `ref`。
  - 需要可重置的状态，使用“工厂函数 + `Object.assign`”模式：

    ```ts
    const createInitialState = () => ({
      userInfo: null as UserInfo | null,
      token: '',
    })

    const state = reactive(createInitialState())

    const resetState = () => {
      Object.assign(state, createInitialState())
    }
    ```

- **计算属性（getters）**
  - 通过 `computed` 定义，只读不允许在外部修改：

    ```ts
    const isLogin = computed(() => !!state.token)
    ```

### 2.3 严禁直接修改 Store 状态

- 严格遵守：**修改 Pinia 中的变量只能通过 Store 内的方法（actions）完成，不得在组件中直接修改**。
  - ❌ 禁止：

    ```ts
    const userStore = useUserStore()
    userStore.token = 'xxx'
    userStore.userInfo.name = 'Tom'
    ```

  - ✅ 必须通过 Store 方法：

    ```ts
    const userStore = useUserStore()
    userStore.setToken('xxx')
    userStore.updateUserName('Tom')
    ```

- Store 内部必须为每一种状态变化提供对应方法（action）：
  - 如：`setToken`、`clearToken`、`setUserInfo`、`resetState` 等。
  - 避免过度通用的 `setState(key, value)` 之类写法，影响类型安全与可读性。

### 2.4 Actions 设计规范

- **动作命名**：动词开头，语义清晰：
  - `fetchUserInfo`、`login`、`logout`、`setToken`、`resetState` 等。
- **职责单一**：
  - 获取数据、更新状态、处理缓存等，尽量拆成多个小方法。
- **错误处理**：
  - Actions 内部进行必要的异常捕获，并抛出/返回统一的结果给组件层处理 UI。
- **禁止直接在组件中处理复杂业务状态变更**：
  - 较复杂的状态流转逻辑应放在 Store 的 actions 中，组件负责调用和展示结果。

### 2.5 Store 使用规范

- 组件中使用 Store 时：
  - 通过 `const store = useXxxStore()` 引入。
  - 访问状态：`store.xxx`。
  - 调用方法：`await store.fetchXxx()` / `store.setXxx()`。
- 禁止：
  - 在多个地方随意新增临时字段到 Store 对象。
  - 在模板中进行复杂逻辑，复杂逻辑应放到 Store 或组合式函数中。

---

## 三、函数风格：统一使用箭头函数

### 3.1 组件内函数

- 组件 `setup` 中定义的所有函数，统一使用箭头函数：
  - `const fetchList = async (): Promise<void> => { ... }`
  - `const handleSubmit = (): void => { ... }`
- 对返回类型进行明确声明（尤其是 `async` 函数），提升可读性与类型安全。

### 3.2 工具函数与组合式函数

- 公共方法 / 工具函数统一使用箭头函数，并显式标注输入、输出类型。
- 组合式函数（Hooks）统一命名为 `useXxx`，并使用箭头函数：
  - `export const useUser = () => { ... }`

### 3.3 风格一致性

- 避免同一文件内大量混用 `function foo()` 与箭头函数。
- 无特殊需要时不使用传统函数声明。

---

## 四、控制流程：降低嵌套、优先提前返回

### 4.1 提前返回（Early Return）

- 在条件不满足时，尽量通过“守卫语句”提前返回，而不是套大块 `if/else`：
  - 例如：表单未通过校验时直接 `return`，不要把后续逻辑全部包裹在 `if (valid) { ... }` 中。

### 4.2 限制嵌套层级

- 单个函数逻辑嵌套尽量不超过 **3 层**。
- 条件复杂场景处理策略：
  - 将复杂逻辑拆分为若干个小函数，每个函数只关注单一逻辑。
  - 使用多个简短的 `if (xxx) return` 代替多层嵌套的 `if/else if/else`。

### 4.3 错误处理与健壮性

- 异步函数统一使用 `try/catch` 包裹，保证异常不会直接抛出到未捕获层。
- 错误处理应使用统一的错误处理函数或提示组件，而不是简单的 `console.log`。
- 对外部数据（接口返回、第三方库数据）使用前要进行空值与类型校验，避免直接解构 `undefined`/`null`。

---

## 五、代码风格：优雅、健壮、简单

### 5.1 命名规范

- 变量 / 函数：小驼峰命名，语义明确。
  - 例如：`isLoading`、`userList`、`fetchUserDetail`。
- 组件（模板标签与目录）：统一使用 **kebab-case（短横线）**。
  - 例如：`<user-list />`、`<login-modal />`。
  - 目录/文件示例：`src/components/auth/login-modal/index.vue`。
  - 说明：uni-app 小程序端对组件路径与自动组件解析更敏感，kebab-case 可显著减少“Component is not found in path ...”类问题。
- 组件（脚本 import 变量名）：使用大驼峰命名。
  - 例如：`import LoginModal from '@/components/auth/login-modal/index.vue'`。
- 布尔变量：
  - 以 `is/has/should/can` 开头，表达明确的真假含义。
- 禁止使用无意义命名：
  - 如：`data1`、`list2`、`temp` 等应避免。

### 5.2 组件与页面命名最佳实践

- **组件标签名（Template Tag Name）**
  - 模板中统一使用 kebab-case，避免跨端解析差异：
    - ✅ `<user-list />`、`<user-detail-form />`、`<app-header />`
    - ❌ `<UserList />`（小程序端/自动解析场景下更容易踩坑）。
  - 如需在组件内声明 `name`（可选），推荐仍使用 PascalCase（便于调试与 DevTools 定位）。

- **组件文件与目录结构（统一约定）**
  - 所有组件一律使用“目录名 = kebab-case + `index.vue`”结构，便于扩展同一组件的子文件（types、hooks、样式等）：
    - `src/components/user/user-list/index.vue`
    - `src/components/user/user-list/types.ts`
    - `src/components/user/user-list/hooks.ts`
  - 基础组件同样遵守该结构，例如：
    - `src/components/base/BaseButton/index.vue`
  - 对外引用时：
    - import 变量使用 PascalCase；路径使用 kebab-case：
    - `import UserList from '@/components/user/user-list/index.vue'`

- **页面组件（View/Page）命名**
  - 页面组件同样统一使用目录 + `index.vue` 结构，按业务模块划分：
    - `src/pages/user/list/index.vue`
    - `src/pages/user/detail/index.vue`
    - `src/pages/dashboard/index.vue`
  - 页面级组件可以在 `name` 中携带模块信息，方便调试与 keep-alive：
    - 如 `UserListPage`、`UserDetailPage`、`DashboardPage`。

- **目录命名**
  - 目录统一使用小写短横线（kebab-case）：
    - `user`, `user-center`, `order-list`。
  - 避免缩写过度，目录名应能表达业务含义。

- **路由命名（route name）**
  - 使用大驼峰或驼峰形式，体现模块与页面：
    - 如：`UserList`, `UserDetail`, `DashboardHome`。
  - `path` 使用小写短横线：
    - `/user/list`, `/user/detail/:id`, `/dashboard/home`。
  - `name` 与页面组件在语义上对应，便于通过 `name` 跳转与 keep-alive 配置。

- **通用/基础组件前缀**
  - 项目内抽象的基础组件可约定统一前缀：
    - 如业务组件：`Xxx`，基础封装组件：`BaseXxx` 或 `AppXxx`。
  - 避免与 UI 库组件命名冲突（如 Element Plus、Ant Design Vue 等）。

### 5.3 单一职责与模块拆分

- 单个函数只负责一个相对独立的逻辑：
  - 获取数据、格式化数据、更新视图，尽量拆分开。
- 组件职责清晰，避免“巨石组件”：
  - 超过合理长度（如 300 行以上，可结合团队约定）应考虑拆分子组件。

### 5.4 可读性与可维护性

- 避免过度“技巧性”写法，保持代码直观易懂。
- 对关键业务逻辑、边界条件适当加以说明（如需要），但避免无意义注释。
- 统一使用 TypeScript，避免滥用 `any`，确需使用时用注释说明原因。

---

## 六、样式规范：统一使用 SCSS

### 6.1 基础要求

- 单文件组件统一使用：
  - `<style scoped lang="scss">`（如特殊场景需要全局样式，可明确标注）。
- 充分利用 SCSS 特性：
  - 嵌套、变量、mixins、函数、继承等，减少重复代码。

### 6.2 选择器与命名

- 倾向使用简单的 BEM 风格或团队约定命名方式：
  - 块：`.user-list`
  - 元素：`.user-list__item`
  - 状态：`.user-list--loading`
- 禁止使用无语义类名：
  - 如：`.box`、`.content1`、`.div2` 等。

### 6.3 变量与主题

- 颜色、字号、间距、圆角、阴影等采用 SCSS 变量或 map 统一管理：
  - 集中在独立的变量文件中，例如 `_variables.scss`。
- 通用布局与样式片段抽成 mixins：
  - 例如：统一按钮尺寸、卡片阴影、文本截断等。

---

## 七、避免硬编码（Magic Number / Magic String）

### 7.1 常量集中管理

- 与后端约定的枚举值、状态码、业务常量必须通过常量定义：
  - 状态、角色、类型等使用对象或枚举统一管理。
- 接口地址、资源路径集中管理，方便统一修改与环境切换。

### 7.2 文案与国际化

- 用户可见文本统一通过国际化（如 `vue-i18n`）或统一文案配置管理：
  - 禁止在各处散落硬编码提示文案，如 `"保存成功"`、`"删除失败"`。
- 便于后续统一替换、翻译或风格调整。

### 7.3 尺寸与布局

- 间距、字号、尺寸优先使用设计系统定义的变量或统一规范：
  - 避免在代码中直接写奇怪像素值，如 `13px`、`17px` 等。
- 建议统一采用如 `4px` 或 `8px` 的倍数作为基础布局单位。

---

## 八、Vue 3 + Composition API 约定

### 8.1 组件写法

- 优先使用 `<script setup lang="ts">`。
- `setup` 区域内部按以下顺序组织代码（可根据团队约定微调）：
  - **变量与状态定义**
  - **计算属性**
  - **watch / watchEffect**
  - **业务方法（事件处理、数据请求等）**
  - **生命周期钩子**
  - **对外暴露（如 `defineExpose`）**

### 8.2 组合式函数（Hooks / Composables）

- 公共逻辑抽离成 `useXxx` 函数，统一放在 `src/hooks` 或 `src/composables` 目录。
- `useXxx` 内部同样遵循：
  - `reactive`/`ref` 使用规范。
  - 提前返回、减少嵌套的控制流规范。
  - 类型声明和错误处理规范。
- 组合函数返回值结构清晰：
  - 命名与内部保持一致，避免使用不明意义的缩写。

### 8.3 类型与接口定义

- 对以下内容必须进行显式类型声明：
  - 接口返回数据结构。
  - 组件 props / emits。
  - 重要函数的入参与返回值。
- 优先使用接口（`interface`）或类型别名（`type`）描述业务数据结构。
- 避免滥用 `any`，如需使用，应：
  - 写清楚原因（注释）。
  - 控制作用范围，避免影响全局类型安全。

---

## 九、其他约定（可扩展）

- **日志与调试**
  - `console.log` 仅用于开发调试，不得保留在生产代码中（上线前清理或加条件屏蔽）。
- **文件与目录结构**
  - 遵循约定的项目结构（如 `components`、`views`、`hooks`、`store`、`utils`、`styles` 等），保持清晰一致。
- **第三方库使用**
  - 引入前评估稳定性与维护情况，避免随意更换基础库。
  - 封装与项目强绑定的第三方调用逻辑，避免在各处直接使用原始 API。

---

> 本规范可根据团队实际情况进行扩充与细化，如：代码规范（ESLint/Prettier 规则）、Git 提交规范、路由命名规范、接口约定等。

---

## 十、工程集成规范

工程级别的约定（包括 Pinia 挂载、环境变量、UI 框架、多端打包等），为避免主规范过长，已拆分到独立文档：

- **《前端工程集成规范（Vue 3 + Pinia + uni-app）》**：
  - 文件位置：`frontend/docs/frontend-integration-spec.md`
  - 内容包含：
    - Pinia 入口集成与 `src/stores` 目录约定。
    - 环境变量文件划分、命名规则以及 `import.meta.env` 使用方式。
    - UI 框架选择与注册方式、主题与样式覆盖策略。
    - HTTP 请求封装、国际化与图标方案等全局插件约定。

> 开发时如涉及工程能力（状态管理挂载、构建配置、全局插件等），请优先查阅该集成规范。
