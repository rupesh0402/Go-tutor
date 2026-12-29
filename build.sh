#!/bin/sh
set -eu
cd "$(dirname "$0")"
out="$PWD/go-coach.vsix"
stage=$(mktemp -d)
mkdir "$stage/extension"
cp package.json extension.js instructor.js instructor.svg checkpoint.js course.js lesson.js README.md "$stage/extension/"
mkdir -p "$stage/extension/projects/wordfreq"
cp projects/*.js "$stage/extension/projects/"
cp projects/wordfreq/*.go projects/wordfreq/PROJECT.md "$stage/extension/projects/wordfreq/"
mkdir "$stage/extension/lessons"
cp lessons/*.js "$stage/extension/lessons/"
cp LICENSE "$stage/extension/LICENSE.txt"
for f in engine.js inspect.go; do
  if test -f "$f"; then cp "$f" "$stage/extension/"; fi
done
version=$(node -p 'require("./package.json").version')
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
