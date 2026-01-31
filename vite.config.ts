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
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        manualChunks(id) {
          // Group all Firebase modules into a single chunk to fix initialization errors
          if (id.includes('firebase') || id.includes('@firebase')) {
            return 'firebase';
          }
          
          // React ecosystem - simplified
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'react-vendor';
          }

          // UI libraries that might use forwardRef
          if (id.includes('lucide-react') || id.includes('@radix-ui') || id.includes('class-variance-authority')) {
            return 'ui-vendor';
          }
        }
      }
    },
    // Optimize output
    reportCompressedSize: true,
    // Set a reasonable target for mobile
    assetsInlineLimit: 4096, // 4kb
    // Use esbuild for fast minification
    minify: mode === 'production' ? 'esbuild' : false,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'firebase/app', 'firebase/firestore', 'firebase/auth']
  }
}));
