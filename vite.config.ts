import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** @type {import('vite').UserConfig} */
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react({
        // @ts-ignore - The types for version 6+ might differ, but babel is internally supported.
        babel: {
          plugins: [
            // Only include Locator in development
            mode === "development" && [
              "@locator/babel-jsx",
              {
                env: "development",
              },
            ],
          ].filter(Boolean) as any,
        },
      }),
    ],
    server: {
      port: 5173,
      host: true,
    },
  };
});