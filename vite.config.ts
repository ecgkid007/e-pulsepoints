import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Minify for production with esbuild (faster than terser)
    minify: mode === 'production' ? 'esbuild' : false,
    // Generate source maps only for development
    sourcemap: mode === 'development',
    // Increase chunk size limit for large apps
    chunkSizeWarningLimit: 2000,
    // Target modern browsers for better performance and smaller bundle
    target: ['es2020', 'chrome90', 'firefox88', 'safari14', 'edge90'],
    // Optimize CSS code splitting
    cssCodeSplit: true,
    // Optimize rollup options for better chunking
    rollupOptions: {
      output: {
        // Better chunk naming for cache optimization
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        // Manual chunks for better code splitting
        manualChunks: (id) => {
          // React core
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-core';
          }
          // Firebase
          if (id.includes('firebase/')) {
            return 'firebase';
          }
          // Framer Motion
          if (id.includes('framer-motion')) {
            return 'framer-motion';
          }
          // Radix UI
          if (id.includes('@radix-ui/')) {
            return 'radix-ui';
          }
          // Lucide icons
          if (id.includes('lucide-react')) {
            return 'lucide-icons';
          }
          // Lottie animations
          if (id.includes('lottie') || id.includes('@lottiefiles')) {
            return 'lottie';
          }
          // Chart libraries
          if (id.includes('recharts')) {
            return 'charts';
          }
          // Other large dependencies
          if (id.includes('node_modules/')) {
            return 'vendor';
          }
        }
      }
    },
    // Optimize output
    reportCompressedSize: true,
    // Set a reasonable target for mobile
    assetsInlineLimit: 4096, // 4kb
  },
  // Environment variables
  define: {
    '__DEV__': mode === 'development',
    // Define global variables to avoid issues
    global: 'globalThis'
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'firebase/app', 'firebase/firestore', 'firebase/auth']
  }
}));
