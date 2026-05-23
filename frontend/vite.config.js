import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Crucial: Allows the container to expose the port to your host machine
    port: 3000, // Matches our docker-compose mapping
    watch: {
      usePolling: true, // Ensures hot-reloading works perfectly on Ubuntu file systems inside Docker
    }
  }
})
