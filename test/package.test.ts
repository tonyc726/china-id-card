import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

// 走 package.json 的 exports，需要先 build
describe('package entry', () => {
  it('should load through require()', () => {
    const { isValid } = require('china-id-card');
    expect(isValid('622922197808118498')).toBe(true);
  });

  it('should load through dynamic import()', async () => {
    const { isValid } = await import('china-id-card');
    expect(isValid('622922197808118498')).toBe(true);
  });

  it('should emit both ESM and CommonJS declaration files', () => {
    expect(fs.existsSync(path.join(packageRoot, 'dist/index.d.ts'))).toBe(true);
    expect(fs.existsSync(path.join(packageRoot, 'dist/index.d.cts'))).toBe(
      true
    );
  });

  it('should typecheck in CommonJS under TypeScript module: node16 without TS1479', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'china-id-card-ts-'));
    try {
      const nodeModulesDir = path.join(tmpDir, 'node_modules');
      fs.mkdirSync(nodeModulesDir);
      fs.symlinkSync(
        packageRoot,
        path.join(nodeModulesDir, 'china-id-card'),
        'dir'
      );

      const entryFile = path.join(tmpDir, 'index.ts');
      fs.writeFileSync(
        entryFile,
        [
          "import { isValid, parse, type IDCardInfo } from 'china-id-card';",
          "export const ok: boolean = isValid('622922197808118498');",
          "export const info: IDCardInfo = parse('622922197808118498');",
        ].join('\n')
      );

      const program = ts.createProgram([entryFile], {
        module: ts.ModuleKind.Node16,
        moduleResolution: ts.ModuleResolutionKind.Node16,
        strict: true,
        noEmit: true,
        skipLibCheck: true,
      });

      const diagnostics = ts.getPreEmitDiagnostics(program);
      const messages = diagnostics.map((d) =>
        ts.flattenDiagnosticMessageText(d.messageText, '\n')
      );
      expect(messages).toEqual([]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
