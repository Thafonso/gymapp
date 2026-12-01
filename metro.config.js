// Configuracao do Metro. Mantida minima: so o necessario para o expo-sqlite
// rodar tambem no preview web (no iPhone o SQLite e nativo).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// O expo-sqlite carrega o wa-sqlite como asset .wasm no bundle web.
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// O wa-sqlite usa OPFS e SharedArrayBuffer, que exigem contexto isolado.
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  return middleware(req, res, next);
};

module.exports = config;
