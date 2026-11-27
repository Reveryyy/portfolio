import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // pubblicato su reveryyy.github.io/portfolio
  base: '/portfolio/',
  plugins: [react()],
})
