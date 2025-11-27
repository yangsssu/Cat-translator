import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// [https://vitejs.dev/config/](https://vitejs.dev/config/)
export default defineConfig({
  plugins: [react()],
  base: './', // 👈 关键：必须设置为相对路径，否则打包后找不到资源会导致白屏
})
