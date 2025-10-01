const CopyWebpackPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const path = require('path');

module.exports = function override(config, env) {
  // Add Cesium configuration
  config.plugins.push(
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.join(path.dirname(require.resolve('cesium/package.json')), 'Build/Cesium'),
          to: 'cesium'
        }
      ]
    })
  );

  config.plugins.push(
    new webpack.DefinePlugin({
      CESIUM_BASE_URL: JSON.stringify('/cesium/')
    })
  );

  // Handle Cesium's use of web workers and other Node.js modules
  config.resolve.fallback = {
    ...config.resolve.fallback,
    fs: false,
    Buffer: false,
    http: false,
    https: false,
    zlib: false,
    url: false,
    util: false,
    assert: false,
    crypto: false,
    stream: false
  };

  // Ignore source map warnings for Cesium
  config.ignoreWarnings = [/Failed to parse source map/];

  return config;
};