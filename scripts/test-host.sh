#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
profile=$(mktemp -d)
code --user-data-dir="$profile" --extensions-dir="$profile/extensions" --disable-workspace-trust --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/tests/host-tests.js" --wait
