/// <reference types="vitest/config" />
import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.png', 'icons/apple-touch-icon.png', 'robots.txt'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webp,json,txt}'],
        navigateFallback: 'index.html',
      },
      manifest: {
        name: 'Au potager',
        short_name: 'Au potager',
        description: 'Ton potager, semaine après semaine : plan, semis, tâches, récoltes et graines.',
        lang: 'fr',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        theme_color: '#3F6B3B',
        background_color: '#F6F3EC',
        icons: [
          { src: 'icons/icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
  },
})
