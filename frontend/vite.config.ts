/**
 * Vite configuration
 * - Configure aliases (@/ points to src/)
 * - Set up dev server proxy for backend API
 * - Configure build output directory
 * - Add any required Vite plugins
 */
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
})