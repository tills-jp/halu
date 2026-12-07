// vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'path';

//フレームワーク共通コンポーネントのビルド設定
export default defineConfig({
  // 2026-11-05 Issue #97 Vite 8対応: runesモードで無効な accessors を削除（export function は accessors なしでも mount() の戻り値から呼べる）
  plugins: [
    svelte()
  ],
  // npm run buildで参照される情報
  build: {
    // 2026-11-05 Issue #97 Vite 8対応: __dirname を import.meta.dirname へ（ESMネイティブの設定読込に備える）
    rollupOptions: {
      input: {
        //ダイアログ系コンポーネント一括エントリーポイント
        HaluComponents: path.resolve(import.meta.dirname, 'src/components/HaluComponents/HaluComponents.main.js'),
      },
      output: {
        format: 'es',
        // 2026-11-05 Issue #97 Vite 8対応: inlineDynamicImports: false を削除（動的importを分割する指定で、Rolldownの既定と同じ）
        entryFileNames: '[name].js'
      }
    },
    // outDir: '../SvelteComponent/build',
    outDir: path.resolve(import.meta.dirname, 'build'),
    emptyOutDir: true //出力先フォルダを空にするかどうか(falseにするとbuild/assets内にファイルが増え続ける)
  }
});
