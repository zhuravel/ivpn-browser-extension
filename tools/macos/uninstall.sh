#!/bin/bash
# Removes ivpn-proxy-routes. Run: sudo tools/macos/uninstall.sh
# Routes it added stay until IVPN disconnects; macOS removes them then.
set -eu
PATH=/usr/bin:/bin:/usr/sbin:/sbin

if [ "$(id -u)" != 0 ]; then
  echo "run with sudo: sudo $0" >&2
  exit 77
fi

label='com.bohdan.ivpn-proxy-routes'

launchctl bootout "system/$label" 2>/dev/null || true
rm -f "/Library/LaunchDaemons/$label.plist" /usr/local/libexec/ivpn-proxy-routes
rm -rf /var/db/ivpn-proxy-routes
rm -f /var/log/ivpn-proxy-routes.log

echo "removed: the launchd job, the script, its cached server list and its log"
