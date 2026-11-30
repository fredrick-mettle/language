const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const sharedSource = path.resolve(projectRoot, "../src");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

// The lesson content, exercise builder and progress model live in the web
// repo's src/lib and are imported by ../src/data.ts. Adding the folder to
// watchFolders lets Metro (and Fast Refresh) see them without duplicating the
// content or turning the repo into a full workspace.
config.watchFolders = [...(config.watchFolders ?? []), sharedSource];

module.exports = config;
