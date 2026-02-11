import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

const defaultRemotes = {
  the_number: 'http://localhost:3001/mf-manifest.json',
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
    },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'the_real_humans',
      remotes: defaultRemotes,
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
