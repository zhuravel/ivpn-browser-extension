<p align="center">
  <img src="extension/assets/icon.svg" width="96" height="96" alt="">
</p>

<h1 align="center">Proxy Switcher for IVPN (unofficial)</h1>

<p align="center">
  Send each website through the IVPN server you choose, in Firefox.
</p>

<p align="center">
  <a href="https://github.com/zhuravel/ivpn-browser-extension/actions/workflows/ci.yml"><img src="https://github.com/zhuravel/ivpn-browser-extension/actions/workflows/ci.yml/badge.svg?branch=ivpn" alt="CI"></a>
  <a href="https://addons.mozilla.org/firefox/addon/ivpn-proxy/"><img src="https://img.shields.io/amo/v/ivpn-proxy?label=Firefox%20Add-ons" alt="Version on Firefox Add-ons"></a>
  <img src="https://img.shields.io/badge/Firefox-140%2B-orange" alt="Firefox 140 or later">
  <img src="https://img.shields.io/badge/license-GPL--3.0--or--later-blue" alt="License: GPL 3.0 or later">
  <img src="https://img.shields.io/badge/status-unofficial-lightgrey" alt="Unofficial">
</p>

<!-- prettier-ignore -->
> [!IMPORTANT]
> This is an unofficial extension. It is not affiliated with, endorsed by or supported by IVPN.
> IVPN is a trademark of its owner.

<table>
  <tr>
    <td valign="top"><img src="docs/screenshots/popup-proxied.png" width="300" alt="The popup: wikipedia.org goes out through Zurich"></td>
    <td valign="top"><img src="docs/screenshots/popup-locations.png" width="300" alt="The location picker: countries, cities and servers"></td>
  </tr>
  <tr>
    <td align="center">One website, one location</td>
    <td align="center">Pick a country, a city or a server</td>
  </tr>
</table>

## What it does

Your VPN gives every website the same exit address. This extension lets Firefox use a different IVPN
server for each website, without reconnecting the VPN:

- **A proxy per website.** `wikipedia.org` through Zurich, `archive.org` through Tokyo, the rest as
  usual.
- **One proxy for all websites**, with a list of websites that are never proxied.
- **Random mode.** Every website gets a different server, picked at random.
- **A country badge on the toolbar icon.** Each tab shows the country code of the proxy it uses, or
  🚫 for a website that is never proxied.
- **A connection check.** The popup shows the city, the address and the provider that the current
  tab really goes out through.
- **Import and export** of your proxy settings.

<p align="center">
  <img src="docs/screenshots/toolbar-badges.png" width="720" alt="The toolbar icon on four tabs: AR for Argentina, JP for Japan, a no-entry sign for a never-proxied website, and no badge without a proxy">
</p>

<p align="center">
  <img src="docs/screenshots/options-proxy.png" width="620" alt="The options page: a proxy for all websites and one per domain">
</p>

## How it works

IVPN runs a [SOCKS5 proxy](https://www.ivpn.net/knowledgebase/general/socks5-proxy-service/) on each
of its servers. The proxies answer only inside the VPN tunnel and need no login. The extension
downloads IVPN's public server list and tells Firefox which proxy to use for which website. A
proxied page then travels from you to the IVPN server you are connected to, and from there to the
server you picked.

The extension does not connect or disconnect the VPN. The IVPN app does that.

## Requirements

- Firefox 140 or later, on a computer.
- An IVPN subscription, and the IVPN app connected. Without the VPN the proxies do not answer.
- Firefox is not on the bypass list of IVPN's Split Tunnel.

## Install

[**Install from Firefox Add-ons**](https://addons.mozilla.org/firefox/addon/ivpn-proxy/)

Firefox installs new versions by itself.

If you loaded an earlier copy through `about:debugging`, install the extension from Firefox Add-ons
and restart Firefox. The store version then replaces the temporary copy and keeps your settings.

## Use

1. Connect the IVPN app.
2. Open the website, click the extension's button and allow the proxy permissions.
3. Under **Current domain**, click **Select location** and pick a country, a city or a server.

The options page (the gear in the popup) has the full list of your websites, the never-proxy list
and random mode.

## Troubleshooting

**One location times out.** The list leaves out servers that IVPN marks as inactive or in
maintenance, but a listed proxy can still be down. Pick another server in the same city or country.

**Proxied pages do not load, and Firefox's DNS over HTTPS is set to Max Protection.** This is rare.
The extension normally gives Firefox the proxy's address. If it only has the proxy's name, Firefox
refuses to look that name up in Max Protection mode. Open the location picker once to load the
addresses again. If that does not help, add `ivpn.net` under Settings, Privacy & Security, DNS over
HTTPS, **Manage Exceptions**.

**Every proxy times out on macOS.** Another VPN on the Mac may be routing the proxies' address range
(`10.1.0.0/16`) to itself. Some company networks do this. [tools/macos](tools/macos/README.md) holds
a small helper that fixes the routes.

**Nothing is proxied.** Check that the IVPN app is connected and that Firefox is not on the Split
Tunnel bypass list. A proxied page never falls back to a direct connection. It fails to load
instead.

## Privacy

The extension has no analytics and no server of its own. It makes two kinds of requests, both to
IVPN:

- `https://api.ivpn.net/v5/servers/stats` is the public server list with the proxies' addresses. The
  extension loads it each time the location picker opens. It also loads it when the popup opens and
  the stored list is older than a day. If that request fails, the extension loads
  `https://api.ivpn.net/v5/servers.json` instead. These requests never go through a proxy you
  picked. They use the VPN connection itself.
- `https://api.ivpn.net/v4/geo-lookup` is the connection check. It runs each time the popup opens
  and each time the proxy settings change.

Your settings stay in Firefox's local storage.

## Permissions

- `management`: recommend third-party extensions.
- `privacy`: toggle WebRTC and check HTTPS-Only mode.
- `search`: check the default search engine.
- `storage`: save preferences.
- `*://*.ivpn.net/*`: load the server list and check the connection.
- Optional. Firefox asks for these the first time you use a proxy: `proxy`, `tabs` (settings of the
  active tab) and `<all_urls>` (a proxy per domain).

## Development

This needs Node 26 and npm 11.20 or later.

```sh
git clone https://github.com/zhuravel/ivpn-browser-extension.git
cd ivpn-browser-extension
npm ci
npm run lint && npm run tsc && npm test
npm run build
```

The build is in `extension/`. To try it, load `extension/manifest.json` as a temporary add-on on
`about:debugging`. Firefox removes a temporary add-on when it closes. `npm run pack:xpi` packs the
folder into one unsigned `.xpi` file, which can be loaded the same way.

### Branches and syncing with upstream

- `main` is an exact copy of the `main` branch of
  [mullvad/browser-extension](https://github.com/mullvad/browser-extension). Never commit to it.
- `ivpn` is the default branch and holds everything this fork changes.

To take new upstream changes:

```sh
gh repo sync zhuravel/ivpn-browser-extension --branch main
git fetch origin
git switch ivpn
git merge origin/main
npm ci && npm run lint && npm run tsc && npm test && npm run build
git push
```

With the `main` branch selected, the "Sync fork" button on GitHub does the same as the first line.
Expect merge conflicts in the files this fork changed: the server list, the connection check and the
texts. After a merge, `git grep -il mullvad` must list only `LICENSE.md`, `README.md` and
`src/components/OptionsTabs/AboutTab.vue`.

## Credits

This program is licensed GPL v3+ and is a modified version of the
[Mullvad Browser Extension](https://github.com/mullvad/browser-extension) by Mullvad VPN AB,
modified in December 2026 to work with IVPN. See [LICENSE.md](LICENSE.md) for the license and the
third-party notes.
