/**
 * Configuración de Karma (ejecutor de pruebas) + Jasmine (framework de pruebas).
 *
 *  - Karma abre un Chrome sin ventana (ChromeHeadless), carga las pruebas y muestra el resultado.
 *  - Jasmine aporta describe / it / expect / spyOn.
 *  - esbuild compila el JSX y junta en un solo archivo (bundle) todas las pruebas que importa
 *    src/tests/index.spec.js.
 *  - karma-coverage lee el objeto window.__coverage__ que deja babel-plugin-istanbul
 *    y genera el reporte de cobertura en coverage/ (HTML, resumen en consola y lcov).
 *
 * Basado en el karma.conf.cjs del commit 129f58a, agregando la cobertura.
 * Ejecutar con: npm test
 */
const path = require('path');
const babel = require('@babel/core');

/**
 * Plugin de esbuild que "instrumenta" (agrega contadores) el código de src/
 * para saber qué líneas se ejecutaron durante las pruebas.
 * No instrumenta las pruebas, node_modules ni main.jsx (solo arranca la app).
 */
const instrumentarCobertura = {
  name: 'istanbul',
  setup(build) {
    build.onLoad({ filter: /[\\/]src[\\/].*\.jsx?$/ }, async (args) => {
      const relativo = path.relative(__dirname, args.path);
      if (/[\\/]tests[\\/]|\.spec\.jsx?$|main\.jsx$/.test(relativo)) return undefined;
      const fuente = await require('fs').promises.readFile(args.path, 'utf8');
      const resultado = await babel.transformAsync(fuente, {
        filename: args.path,
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ['jsx'] },
        plugins: [['istanbul', { cwd: __dirname }]],
      });
      return { contents: resultado.code, loader: 'jsx' };
    });
  },
};

module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    // Un único punto de entrada que importa setup.js y todas las pruebas (ver src/tests/index.spec.js)
    files: [{ pattern: 'src/tests/index.spec.js', watched: false }],
    preprocessors: { 'src/tests/index.spec.js': ['esbuild'] },
    plugins: ['karma-jasmine', 'karma-chrome-launcher', 'karma-esbuild', 'karma-coverage'],
    esbuild: {
      jsx: 'automatic',
      plugins: [instrumentarCobertura],
      define: {
        'process.env.NODE_ENV': '"test"',
        // En Vite existe import.meta.env; en las pruebas lo reemplazamos por un objeto vacío
        'import.meta.env': '{}',
      },
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [
        { type: 'html', subdir: 'html' },
        { type: 'lcovonly', subdir: '.', file: 'lcov.info' },
        { type: 'json-summary', subdir: '.', file: 'coverage-summary.json' },
        { type: 'text-summary' },
        { type: 'text' },
      ],
    },
    browsers: ['ChromeHeadless'],
    singleRun: true,
    autoWatch: false,
  });
};
