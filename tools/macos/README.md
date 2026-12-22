# macOS: routes to IVPN's proxies when another VPN is in the way

IVPN's SOCKS5 proxies have private addresses in `10.1.0.0/16`. They answer only inside the IVPN
tunnel. If another VPN on the Mac claims a route that covers those addresses (for example a company
network that routes `10.0.0.0/15`), the proxies time out, in this extension and everywhere else.

You need this helper only in that case. Check with IVPN connected:

```sh
route -n get 10.1.0.1 | grep interface
```

If the interface is not IVPN's tunnel, install the helper.

## What it does

`ivpn-proxy-routes` runs as a root launchd job. Each time IVPN connects over WireGuard, it adds one
host route per proxy address on IVPN's interface: `10.1.0.1` and the address of every
`socks5.<server>.gw.ivpn.net` name. It never routes an address outside `10.1.0.0/16`. macOS removes
the routes when IVPN disconnects.

It changes only the routing table. It does not touch the settings of any VPN, DNS or the firewall.

## Install

```sh
sudo tools/macos/install.sh
```

This copies the script to `/usr/local/libexec/ivpn-proxy-routes` and the job to
`/Library/LaunchDaemons/com.bohdan.ivpn-proxy-routes.plist`, then starts it. The log is
`/var/log/ivpn-proxy-routes.log`.

To see what it would do, without root and without changing anything:

```sh
tools/macos/ivpn-proxy-routes --once --dry-run
```

## Remove

```sh
sudo tools/macos/uninstall.sh
```
