import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default {
  // Consult https://svelte.dev/docs#compile-time-svelte-preprocess
  // for more information about preprocessors
  preprocess: vitePreprocess(),
  // 2026-11-05 Issue #97 Vite 8対応: runesモードで無効な accessors を削除
  compilerOptions: {
    runes: true,
  },
}
