const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '..');
const engineModuleRoot = path.resolve(workspaceRoot, 'modules/expo-wordcraft-engine');

const config = getDefaultConfig(projectRoot);
config.watchFolders = [engineModuleRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
