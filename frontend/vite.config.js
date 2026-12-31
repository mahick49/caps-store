import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    allowedHosts: ['.trycloudflare.com', 'bottom-assist-bestsellers-athletic.trycloudflare.com']
  }
})
