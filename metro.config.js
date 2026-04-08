const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix for import.meta error on web
// Force CommonJS condition to avoid ESM-only features like import.meta
config.resolver.unstable_conditionNames = ['require', 'default'];
config.resolver.unstable_enablePackageExports = true;

// Prevent Metro from watching the home directory (causes EACCES on Docker socket)
config.watchFolders = [__dirname];
config.resolver.blockList = [
  /.*\\AppData\\.*/,
];

module.exports = config;
