# Run in Windows PowerShell from the extracted course folder.
$ErrorActionPreference = 'Stop'
$base = Join-Path $HOME '.go-tutor\local'
$tools = Join-Path $base tools
$workspace = Join-Path $base practice
$extensions = Join-Path $base extensions
$extension = Join-Path $extensions 'localcoach.go-drill-coach'
$data = Join-Path $base data
function Install-TutorTool([string]$Name, [string]$Executable) {
    $entry = Get-Content "$PSScriptRoot\scripts\tools.lock" | Where-Object { $_ -like "$Name windows-amd64 *" }
    if (!$entry) { throw "Missing release information for $Name." }
    $tool,$platform,$digest,$url = $entry -split ' '
    $dest = Join-Path $tools "$Name-$digest"
    $path = Join-Path $dest $Executable
    if (Test-Path -LiteralPath $path) { return $path }
    $stage = Join-Path $tools ([guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $stage | Out-Null
    try {
        Write-Host "Downloading $Name from its publisher. This may take a few minutes."
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile "$stage\tool.zip"
        if ((Get-FileHash "$stage\tool.zip" -Algorithm SHA256).Hash -ne $digest) {
            throw "Download verification failed for $Name. Run Start.ps1 again."
        }
        Expand-Archive -LiteralPath "$stage\tool.zip" -DestinationPath "$stage\unpacked"
        if (!(Test-Path "$stage\unpacked\$Executable")) { throw "Unexpected archive structure for $Name." }
        Move-Item -LiteralPath "$stage\unpacked" -Destination $dest
        return $path
    } finally {
        Remove-Item -Recurse -Force -LiteralPath $stage
    }
}
function Show-ToolPlan([string]$Name, [string]$Executable, [bool]$Existing) {
    if ($Existing) { Write-Host "${Name}: use installed version"; return }
    $entry = Get-Content "$PSScriptRoot\scripts\tools.lock" | Where-Object { $_ -like "$Name windows-amd64 *" }
    $digest = ($entry -split ' ')[2]
    if (Test-Path -LiteralPath "$tools\$Name-$digest\$Executable") {
        Write-Host "${Name}: reuse private copy"
    } else {
        Write-Host "${Name}: download a private copy from its publisher"
    }
}
while ($true) {
    Write-Host @'

Go Tutor | Choose how to learn

  1  Start on this computer (recommended). Download only missing tools.
  2  Start with private copies of Go and VS Code.
  3  Learn in GitHub Codespaces. Account required. Usage charges may apply.
  4  Check this computer without installing anything.
  0  Quit
'@
    $choice = Read-Host 'Your choice [1]'
    if (!$choice) { $choice = '1' }
    if ($choice -eq '0') { return }
    if ($choice -eq '3') {
        Start-Process 'https://codespaces.new/rupesh0402/Go-tutor'
        return
    }
    if ($choice -notin '1','2','4') { Write-Host 'Choose 0, 1, 2, 3 or 4.'; continue }
    $useGo = $false
    $editor = $null
    if ($choice -ne '2') {
        if ((Get-Command go.exe -ErrorAction SilentlyContinue) -and (Get-Command gofmt.exe -ErrorAction SilentlyContinue)) {
            $useGo = (go version) -match 'go1\.(2[2-9]|[3-9][0-9])\.'
        }
        $editor = (Get-Command code.cmd -ErrorAction SilentlyContinue).Source
        if ($editor -and ((& $editor --version | Select-Object -First 1) -notmatch '^1\.(8[5-9]|9[0-9]|[1-9][0-9]{2,})\.')) {
            $editor = $null
        }
    }
    Show-ToolPlan go 'go\bin\go.exe' $useGo
    Show-ToolPlan code 'bin\code.cmd' ([bool]$editor)
    Write-Host "Tutor and practice files: $base"
    if ($choice -eq '4') { continue }
    if ((Read-Host 'Set up the tutor and open it? [y/N]') -in 'y','yes') { break }
    Write-Host 'No changes made.'
}
New-Item -ItemType Directory -Force -Path $tools,$workspace,$extension,"$data\User" | Out-Null
$oldPath = $env:Path
$oldGoRoot = $env:GOROOT
$oldWorkspace = $env:GO_TUTOR_WORKSPACE
try {
    if (!$useGo) {
        $goPath = Install-TutorTool go 'go\bin\go.exe'
        $env:Path = (Split-Path $goPath) + ';' + $env:Path
        $env:GOROOT = Split-Path (Split-Path $goPath)
    }
    if (!$editor) { $editor = Install-TutorTool code 'bin\code.cmd' }
    foreach ($item in 'src','package.json','LICENSE','README.md') {
        Copy-Item -LiteralPath "$PSScriptRoot\$item" -Destination $extension -Recurse -Force
    }
    if (!(Test-Path "$data\User\settings.json")) {
        '{"workbench.startupEditor":"none","editor.wordWrap":"on","telemetry.telemetryLevel":"off"}' | Set-Content "$data\User\settings.json" -Encoding ASCII
    }
    $env:GO_TUTOR_WORKSPACE = $workspace
    Write-Host 'Opening Go Tutor. If asked, review the trust prompt for your practice folder.'
    & $editor --user-data-dir $data --extensions-dir $extensions $workspace
    if ($LASTEXITCODE -ne 0) { throw 'Could not open VS Code. Try the GitHub Codespaces option in README.md.' }
} finally {
    $env:Path = $oldPath
    $env:GOROOT = $oldGoRoot
    $env:GO_TUTOR_WORKSPACE = $oldWorkspace
}
