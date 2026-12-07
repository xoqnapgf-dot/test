import { defineConfig, mergeConfig } from 'vite';
import originalConfig from './vite.config';

export default mergeConfig(originalConfig, defineConfig({
  base: './',
  build: { emptyOutDir: true },
}));