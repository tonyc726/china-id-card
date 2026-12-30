import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    dts({
      insertTypesEntry: true,
      tsconfigPath: './tsconfig.json',
      afterBuild() {
        const dtsPath = path.resolve(__dirname, 'dist/index.d.ts');
        const dctsPath = path.resolve(__dirname, 'dist/index.d.cts');
        if (fs.existsSync(dtsPath)) {
          fs.copyFileSync(dtsPath, dctsPath);
        }
      },
    }),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'chinaIdCard',
      formats: ['es', 'cjs', 'umd'],
      fileName: (format) =>
        format === 'cjs' ? 'index.cjs' : `index.${format}.js`,
    },
    emptyOutDir: true,
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
  },
});
