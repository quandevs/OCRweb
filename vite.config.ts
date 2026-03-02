import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/OCRweb',
  resolve: {
    alias: { 
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
 