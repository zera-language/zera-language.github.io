[CmdletBinding()]
param(
    [string]$Version = "latest",
    [string]$InstallDir = ""
)

$ErrorActionPreference = "Stop"
$Repo = "zera-language/zera"

if ([string]::IsNullOrWhiteSpace($InstallDir)) {
    $InstallDir = Join-Path $env:LOCALAPPDATA "Programs\Zera"
}

$Arch = if ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
$ApiUrl = if ($Version -eq "latest" -or [string]::IsNullOrWhiteSpace($Version)) {
    "https://api.github.com/repos/$Repo/releases/latest"
} else {
    $Tag = if ($Version.StartsWith("v")) { $Version } else { "v$Version" }
    "https://api.github.com/repos/$Repo/releases/tags/$Tag"
}

Write-Host "[zera] Checking $Repo releases ($Arch)..." -ForegroundColor Cyan

try {
    $Headers = @{
        "Accept"     = "application/vnd.github+json"
        "User-Agent" = "zera-installer-script"
    }
    $Release = Invoke-RestMethod -Uri $ApiUrl -Headers $Headers
} catch {
    $StatusCode = $_.Exception.Response.StatusCode.value__
    if ($StatusCode -eq 404) {
        Write-Host ""
        Write-Host "[zera] No official release is published yet." -ForegroundColor Yellow
        Write-Host "[zera] First official release (v1.0.0) is scheduled for September 2027." -ForegroundColor Yellow
        Write-Host "[zera] Try Zera in your browser now: https://zera-language.github.io/playground"
        return
    }
    throw
}

$Asset = $Release.assets | Where-Object {
    $_.name -match "Portable\.zip$" -and $_.name -match $Arch
} | Select-Object -First 1

if (-not $Asset) {
    throw "Could not find a Windows $Arch Portable archive in release $($Release.tag_name)."
}

$ShaAsset = $Release.assets | Where-Object { $_.name -eq "$($Asset.name).sha256" } | Select-Object -First 1
$TmpDir = Join-Path $env:TEMP ("zera_install_" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $TmpDir | Out-Null

try {
    $ZipPath = Join-Path $TmpDir $Asset.name
    Write-Host "[zera] Downloading $($Asset.name)..." -ForegroundColor Cyan
    Invoke-WebRequest -Uri $Asset.browser_download_url -OutFile $ZipPath -UseBasicParsing

    if ($ShaAsset) {
        $ShaPath = Join-Path $TmpDir $ShaAsset.name
        Invoke-WebRequest -Uri $ShaAsset.browser_download_url -OutFile $ShaPath -UseBasicParsing
        $Expected = ((Get-Content -LiteralPath $ShaPath -Raw).Trim() -split '\s+')[0].ToLowerInvariant()
        $Actual = (Get-FileHash -LiteralPath $ZipPath -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($Actual -ne $Expected) {
            throw "SHA-256 verification failed for $($Asset.name)! Expected $Expected, got $Actual."
        }
        Write-Host "[zera] SHA-256 verified." -ForegroundColor Green
    }

    $ExtractDir = Join-Path $TmpDir "extract"
    Expand-Archive -LiteralPath $ZipPath -DestinationPath $ExtractDir -Force

    $InnerRoot = Get-ChildItem -LiteralPath $ExtractDir -Directory | Select-Object -First 1
    $SourceDir = if ($InnerRoot -and (Test-Path (Join-Path $InnerRoot.FullName "bin\zera.exe"))) {
        $InnerRoot.FullName
    } else {
        $ExtractDir
    }

    if (Test-Path -LiteralPath $InstallDir) {
        Remove-Item -LiteralPath $InstallDir -Recurse -Force
    }
    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    Copy-Item -Path (Join-Path $SourceDir "*") -Destination $InstallDir -Recurse -Force

    $ZeraExe = Join-Path $InstallDir "bin\zera.exe"
    if (-not (Test-Path -LiteralPath $ZeraExe)) {
        throw "Installation finished but $ZeraExe was not found."
    }

    & $ZeraExe --env install
    & $ZeraExe --version

    Write-Host ""
    Write-Host "[zera] Installed $($Release.tag_name) to $InstallDir" -ForegroundColor Green
    Write-Host "[zera] Open a new terminal to run 'zera' and 'zpm'." -ForegroundColor Green
} finally {
    Remove-Item -LiteralPath $TmpDir -Recurse -Force -ErrorAction SilentlyContinue
}
