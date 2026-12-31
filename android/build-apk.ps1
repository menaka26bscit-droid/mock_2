<#
.SYNOPSIS
    Builds and signs the Eduvia Android release APK using Android SDK build-tools.
.DESCRIPTION
    Compiles resources with aapt2, compiles MainActivity.java with javac,
    converts bytecode to classes.dex with d8, packages offline Eduvia web assets,
    aligns with zipalign, and signs with apksigner (v1+v2+v3).
#>
param(
    [string]$JdkHome = "D:\AndroidTools\jdk21\jdk-21.0.13.1+2",
    [string]$SdkRoot = "D:\Android\sdk",
    [string]$BuildToolsVersion = "36.0.0",
    [string]$PlatformVersion = "android-37.0"
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir
$AppMain = Join-Path $ScriptDir "app\src\main"
$BuildDir = Join-Path $ScriptDir "build-out"
$ApkOutDir = Join-Path $RepoRoot "apk"
$SigningDir = Join-Path $ScriptDir ".signing"
$KeystorePath = Join-Path $SigningDir "eduvia-release.jks"
$KeyAlias = "eduvia"
$KeyPass = "eduvia2026release"

$BuildTools = Join-Path $SdkRoot "build-tools\$BuildToolsVersion"
$AndroidJar = Join-Path $SdkRoot "platforms\$PlatformVersion\android.jar"
$Aapt2 = Join-Path $BuildTools "aapt2.exe"
$D8 = Join-Path $BuildTools "d8.bat"
$ZipAlign = Join-Path $BuildTools "zipalign.exe"
$ApkSigner = Join-Path $BuildTools "apksigner.bat"
$Javac = Join-Path $JdkHome "bin\javac.exe"
$Keytool = Join-Path $JdkHome "bin\keytool.exe"

$env:JAVA_HOME = $JdkHome
$env:PATH = "$JdkHome\bin;$env:PATH"

foreach ($tool in @($AndroidJar, $Aapt2, $D8, $ZipAlign, $ApkSigner, $Javac, $Keytool)) {
    if (-not (Test-Path $tool)) {
        throw "Required build tool not found: $tool"
    }
}

Write-Host "==> Cleaning build directory..." -ForegroundColor Cyan
if (Test-Path $BuildDir) { Remove-Item $BuildDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path "$BuildDir\compiled-res", "$BuildDir\gen", "$BuildDir\classes", "$BuildDir\dex", $ApkOutDir, $SigningDir | Out-Null

Write-Host "==> Compiling Android resources with aapt2..." -ForegroundColor Cyan
$ResDir = Join-Path $AppMain "res"
& $Aapt2 compile --dir $ResDir -o "$BuildDir\compiled-res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

Write-Host "==> Linking resources & generating R.java..." -ForegroundColor Cyan
$Manifest = Join-Path $AppMain "AndroidManifest.xml"
$AssetsDir = Join-Path $AppMain "assets"
& $Aapt2 link `
    -o "$BuildDir\unsigned.apk" `
    -I $AndroidJar `
    --manifest $Manifest `
    --java "$BuildDir\gen" `
    --min-sdk-version 24 `
    --target-sdk-version 35 `
    --auto-add-overlay `
    "$BuildDir\compiled-res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "==> Compiling Java sources..." -ForegroundColor Cyan
$JavaSources = Get-ChildItem -Path "$AppMain\java", "$BuildDir\gen" -Filter "*.java" -Recurse | ForEach-Object { $_.FullName }
& $Javac --release 11 -classpath $AndroidJar -d "$BuildDir\classes" $JavaSources
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "==> Converting bytecode to DEX with d8..." -ForegroundColor Cyan
$ClassFiles = Get-ChildItem -Path "$BuildDir\classes" -Filter "*.class" -Recurse | ForEach-Object { $_.FullName }
& $D8 --lib $AndroidJar --min-api 24 --output "$BuildDir\dex" $ClassFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "==> Injecting classes.dex and POSIX-normalized assets/www/* into APK..." -ForegroundColor Cyan
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$BuildDir\unsigned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$BuildDir\dex\classes.dex", "classes.dex", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    $AssetFiles = Get-ChildItem -Path $AssetsDir -File -Recurse
    foreach ($file in $AssetFiles) {
        $rel = $file.FullName.Substring($AssetsDir.Length + 1).Replace('\', '/')
        $entryName = "assets/$rel"
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $zip.Dispose()
}

Write-Host "==> Aligning APK with zipalign..." -ForegroundColor Cyan
$AlignedApk = Join-Path $BuildDir "aligned.apk"
& $ZipAlign -f -p 4 "$BuildDir\unsigned.apk" $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

if (-not (Test-Path $KeystorePath)) {
    Write-Host "==> Generating release keystore..." -ForegroundColor Cyan
    & $Keytool -genkeypair -v `
        -keystore $KeystorePath `
        -alias $KeyAlias `
        -keyalg RSA `
        -keysize 2048 `
        -validity 10000 `
        -storepass $KeyPass `
        -keypass $KeyPass `
        -dname "CN=Eduvia, OU=Student Benefits, O=Eduvia, L=Campus, S=State, C=US"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

Write-Host "==> Signing release APK with apksigner..." -ForegroundColor Cyan
$FinalApk = Join-Path $ApkOutDir "eduvia-release.apk"
& $ApkSigner sign `
    --ks $KeystorePath `
    --ks-key-alias $KeyAlias `
    --ks-pass "pass:$KeyPass" `
    --key-pass "pass:$KeyPass" `
    --out $FinalApk `
    $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

Write-Host "==> Verifying signed release APK..." -ForegroundColor Cyan
& $ApkSigner verify --verbose $FinalApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$SizeKB = [Math]::Round((Get-Item $FinalApk).Length / 1KB, 1)
Write-Host "==> SUCCESS: $FinalApk ($SizeKB KB)" -ForegroundColor Green
