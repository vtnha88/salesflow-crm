import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Split heavy third-party libraries into long-term cacheable chunks
        codeSplitting: {
          groups: [
            { name: "vendor-charts", test: /node_modules[\\/](recharts|d3-|victory-vendor|decimal\.js|es-toolkit)/ },
            { name: "vendor-table", test: /node_modules[\\/]@tanstack/ },
            { name: "vendor-dnd", test: /node_modules[\\/]@dnd-kit/ },
            { name: "vendor-forms", test: /node_modules[\\/](react-hook-form|@hookform|zod)/ },
            { name: "vendor-radix", test: /node_modules[\\/](@radix-ui|cmdk|react-day-picker|sonner)/ },
            { name: "vendor-react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
