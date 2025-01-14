import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { terser } from 'rollup-plugin-terser';
import pkg from './package.json';

export default [
  // UMD версия для браузера
  {
    input: 'src/index.js',
    output: {
      name: 'ArshinAPI',
      file: pkg.browser,
      format: 'umd',
      globals: {
        axios: 'axios'
      }
    },
    external: ['axios'],
    plugins: [
      resolve(),
      commonjs(),
      terser()
    ]
  },
  // CommonJS (для Node.js) и ES модуль
  {
    input: 'src/index.js',
    external: ['axios', 'node-fetch'],
    output: [
      { file: pkg.main, format: 'cjs' },
      { file: pkg.module, format: 'es' }
    ],
    plugins: [
      resolve(),
      commonjs()
    ]
  }
];
