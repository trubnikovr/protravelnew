const fs = require('fs');
const path = require('path');
const {parseEnv} = require('util');

const envPath = path.join(__dirname, '.env');
const readEnv = () => (fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '');

module.exports = api => {
  const contents = api.cache.using(readEnv);
  const apiBaseUrl = parseEnv(contents).API_BASE_URL || '';
  const sentryDsn = parseEnv(contents).SENTRY_DSN || '';

  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: [babel => ({
      visitor: {
        Identifier(nodePath) {
          if (nodePath.node.name === '__MOBILE_API_BASE_URL__' && nodePath.isReferencedIdentifier()) {
            nodePath.replaceWith(babel.types.stringLiteral(apiBaseUrl));
          }
          if (nodePath.node.name === '__MOBILE_SENTRY_DSN__' && nodePath.isReferencedIdentifier()) {
            nodePath.replaceWith(babel.types.stringLiteral(sentryDsn));
          }
        },
      },
    })],
  };
};
