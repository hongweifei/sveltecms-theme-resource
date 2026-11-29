import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import path from "node:path";

/**
 * 测试配置：宿主框架在仓内 .sveltecms/（ensure-host 自动装配），#lib 解析到
 * .sveltecms/src/lib；`$app/*` 走宿主 __mocks__——主题组件与框架工具（csrf 等）
 * 在 node 环境下没有 SvelteKit 运行时注入，缺别名会整份测试装不起来。
 */
const HOST = path.resolve(import.meta.dirname, ".sveltecms");

export default defineConfig({
  resolve: {
    alias: {
      "#lib": path.join(HOST, "src/lib"),
      $lib: path.join(HOST, "src/lib"),
      "$app/env": path.join(HOST, "src/__mocks__/app-env.ts"),
      "$app/env/private": path.join(HOST, "src/__mocks__/env-private.ts"),
      "$app/state": path.join(HOST, "src/__mocks__/app-state.ts"),
    },
  },
  // 组件渲染测试（svelte/server render）需要 Svelte 编译器；纯逻辑测试不受影响
  plugins: [
    svelte({
      compilerOptions: { runes: true },
      preprocess: [vitePreprocess()],
    }),
  ],
  test: {
    include: ["theme/**/*.test.ts"],
    environment: "node",
    globals: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
