import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const config = defineConfig({
  globalCss: {
    body: { bg: 'gray.50', color: 'gray.900' }
  },
  theme: {
    tokens: {
      fonts: {
        body: { value: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
        heading: { value: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }
      }
    }
  }
});

export const system = createSystem(defaultConfig, config);
