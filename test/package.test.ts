import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// 走 package.json 的 exports，需要先 build
describe('package entry', () => {
  it('should load through require()', () => {
    const { isValid } = require('china-id-card');
    expect(isValid('622922197808118498')).toBe(true);
  });
});
