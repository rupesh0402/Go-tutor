#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
out="$PWD/dist/go-coach.vsix"
stage=$(mktemp -d)
dest="$stage/extension"
mkdir -p "$dest/scripts" "$dest/src/app" "$dest/src/projects/wordfreq" "$dest/src/lessons/catalog" "$dest/src/lessons/learning" "$dest/src/lessons/help" "$dest/src/lessons/views" "$dest/src/commands" "$dest/src/content/topics"
cp scripts/practice.js "$dest/scripts/"
cp package.json README.md "$dest/"
cp LICENSE "$dest/LICENSE.txt"
cp src/*.js src/inspect.go src/instructor.svg "$dest/src/"
cp src/projects/*.js "$dest/src/projects/"
cp src/projects/wordfreq/*.go src/projects/wordfreq/PROJECT.md "$dest/src/projects/wordfreq/"
cp -R src/lessons/. "$dest/src/lessons/"
cp src/app/*.js "$dest/src/app/"
cp src/commands/*.js "$dest/src/commands/"
cp src/content/*.js "$dest/src/content/"
cp -R src/content/topics/. "$dest/src/content/topics/"
version=$(node -p 'require("./package.json").version')
# Catch missing runtime modules or stale manifest paths before distributing.
(
  cd "$dest"
  node -e '
    const fs = require("node:fs")
    const pkg = require("./package.json")
    fs.accessSync(pkg.main)
    for (const view of pkg.contributes.viewsContainers.activitybar) fs.accessSync(view.icon)
    require("./src/app/checks")
    require("./scripts/practice")
    require("./src/engine")
    require("./src/projects/commands")
  '
)
cd "$stage"
cat > extension.vsixmanifest <<XML
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
<Metadata><Identity Language="en-US" Id="go-drill-coach" Version="$version" Publisher="localcoach"/>
<DisplayName>Go Drill Coach</DisplayName><Description>Local Go practice inside VS Code</Description>
<Properties><Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.85.0"/></Properties></Metadata>
<Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation>
<Dependencies/><Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets>
</PackageManifest>
XML
cat > '[Content_Types].xml' <<'XML'
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="json" ContentType="application/json"/>
<Default Extension="js" ContentType="application/javascript"/>
<Default Extension="svg" ContentType="image/svg+xml"/>
<Default Extension="go" ContentType="text/plain"/>
<Default Extension="md" ContentType="text/markdown"/>
<Default Extension="txt" ContentType="text/plain"/>
<Default Extension="vsixmanifest" ContentType="text/xml"/>
</Types>
XML
zip -qr bundle.vsix extension extension.vsixmanifest '[Content_Types].xml'
mv bundle.vsix "$out"
