import netlify from '@netlify/vite-plugin-tanstack-start'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    // App deploys to standard Netlify Functions; disable local Deno Edge Functions emulation
    // to avoid `@netlify/edge-functions-dev` `--allow-scripts` incompatibility on Windows.
    netlify({
      dev: {
        edgeFunctions: {
          enabled: false,
        },
      },
    }),
  ],
})
