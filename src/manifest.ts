import fs from 'fs-extra';
import type { Manifest } from 'webextension-polyfill';
import type PkgType from '../package.json';
import { isDev, port, r } from '../scripts/utils';

export async function getManifest() {
  const pkg = (await fs.readJSON(r('package.json'))) as typeof PkgType;

  // update this file to update this manifest.json
  // can also be conditional based on your need
  const manifest: Manifest.WebExtensionManifest = {
    manifest_version: 2,
    name: pkg.displayName || pkg.name,
    version: pkg.version,
    description: pkg.description,
    browser_action: {
      default_icon: './assets/icon.svg',
      default_popup: './dist/popup/index.html',
      default_area: 'navbar',
    },
    options_ui: {
      page: './dist/options/index.html',
      open_in_tab: true,
    },
    background: {
      page: './dist/background/index.html',
      persistent: true,
    },
    icons: {
      '16': './assets/icon.svg',
      '48': './assets/icon.svg',
      '96': './assets/icon.svg',
    },
    permissions: ['management', 'privacy', 'search', 'storage', '*://*.ivpn.net/*'],
    optional_permissions: ['proxy', 'tabs', '<all_urls>'],
    browser_specific_settings: {
      gecko: {
        strict_min_version: '140.0',
        id: 'ivpn-browser-extension@zhuravel.github.io',
        // The extension itself sends no user data anywhere: it only downloads IVPN's
        // server list and asks IVPN's API where the connection comes out
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
    incognito: 'spanning',
  };

  if (isDev) {
    // this is required on dev for Vite script to load
    // eslint-disable-next-line no-useless-escape
    manifest.content_security_policy = `script-src \'self\' http://localhost:${port}; object-src \'self\'`;
  }

  return manifest;
}
