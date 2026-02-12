import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  server: { port: 3002 },
  source: {
    entry: {
      index: { import: './src/entry.ts', html: true },
    },
  },
  tools: {
    rspack: {
      output: { publicPath: 'auto', uniqueName: 'homepage_customizer' },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'homepage_customizer',
      exposes: { './ThemeCustomizer': './src/ThemeCustomizer' },
      filename: 'remoteEntry.js',
      dts: true,
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
    withZephyr(),
  ],
});
