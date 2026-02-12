import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

const defaultRemotes = {
  the_number: '',
  homepage_customizer: '',
} as const;

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  server: {
    port: 3000,
  },
  output: {
    assetPrefix: '/',
  },
  html: {
    title: 'The Real Humans',
    meta: {
      description: 'The Real Humans',
    },
  },
  source: {
    entry: {
      index: './src/entry.ts',
    },
  },
  tools: {
    rspack: {
      output: {
        uniqueName: 'the_real_humans',
        publicPath: '/',
      },
      watchOptions: {
        ignored: ['**/node_modules/**', '**/@mf-types/**'],
      },
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'the_real_humans',
      remotes: defaultRemotes,
      dts: {
        consumeTypes: {
          typesOnBuild: true,
        },
      },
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
