#!/bin/bash
# Installs ivpn-proxy-routes as a root launchd job. Run: sudo tools/macos/install.sh
set -eu
PATH=/usr/bin:/bin:/usr/sbin:/sbin

if [ "$(id -u)" != 0 ]; then
  echo "run with sudo: sudo $0" >&2
  exit 77
fi

here=$(cd "$(dirname "$0")" && pwd)
label='com.bohdan.ivpn-proxy-routes'
plist="/Library/LaunchDaemons/$label.plist"

install -d -o root -g wheel -m 755 /usr/local/libexec
install -o root -g wheel -m 755 "$here/ivpn-proxy-routes" /usr/local/libexec/ivpn-proxy-routes
install -o root -g wheel -m 644 "$here/$label.plist" "$plist"

launchctl bootout "system/$label" 2>/dev/null || true
launchctl bootstrap system "$plist"

echo "installed: /usr/local/libexec/ivpn-proxy-routes and $plist"
echo "log: /var/log/ivpn-proxy-routes.log"
