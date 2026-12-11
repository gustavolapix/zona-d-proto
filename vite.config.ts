import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // En GitHub Actions detecta '/nombre-del-repo/' solo.
  // Si compilas en tu PC (ej. npm run build + gh-pages), cambia './' por '/NOMBRE_DE_TU_REPO/'
  base: process.env.GITHUB_REPOSITORY
    ? `/${process.env.GITHUB_REPOSITORY.split("/")[1]}/`
    : "./",
  plugins: [react()],
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: "chakra-vendor",
              test: /node_modules[\\/](@chakra-ui|@ark-ui|@zag-js|@emotion|@floating-ui)[\\/]/,
            },
            {
              name: "icons-vendor",
              test: /node_modules[\\/]react-icons[\\/]/,
            },
          ],
        },
      },
    },
  },
});
