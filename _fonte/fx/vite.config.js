import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "../..");
export default {
  root,
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: "assets/js",
    emptyOutDir: false,
    target: "es2019",
    cssCodeSplit: false,
    lib: { entry: resolve(root, "_fonte/fx/main.jsx"), name: "EvoxFX", formats: ["iife"], fileName: () => "fx.js" },
    rollupOptions: { output: { assetFileNames: "fx.[ext]" } },
  },
  define: { "process.env.NODE_ENV": '"production"' },
};
