#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
profile=$(mktemp -d)
mkdir "$profile/practice"
GO_TUTOR_WORKSPACE="$profile/practice" code --user-data-dir="$profile" --extensions-dir="$profile/extensions" --disable-workspace-trust --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/tests/host-tests.js" --wait "$profile/practice"
