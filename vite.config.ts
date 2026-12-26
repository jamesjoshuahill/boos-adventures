import { defineConfig } from 'vite'

export default defineConfig({
  // All interfaces, so the game can be reached from outside a container.
  server: { host: true, port: 5174, strictPort: true },
})
