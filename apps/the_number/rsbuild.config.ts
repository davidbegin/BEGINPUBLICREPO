import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  server: {
    port: 3001,
  },
  source: {
    entry: {
      index: {
        import: './src/entry.ts',
        html: true,
      },
    },
  },
  tools: {
    rspack: {
      output: {
        publicPath: 'auto',
        uniqueName: 'the_number',
      },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'the_number',
      exposes: {
        './TheNumber': './src/TheNumber',
      },
      filename: 'remoteEntry.js',
      dts: true,
      shared: {
        react: {
          singleton: true,
        },
        'react-dom': {
          singleton: true,
        },
      },
    }),
    withZephyr(),
  ],
});
