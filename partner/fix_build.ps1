$ErrorActionPreference = "Stop"

Write-Host "🛠️ Kabadiman Build Fix Script" -ForegroundColor Yellow
Write-Host "=============================" -ForegroundColor Yellow

Write-Host "1. Stopping Gradle Daemons and Metro Bundler..." -ForegroundColor Cyan
Set-Location "d:\kabadiman\apps\partner\android"
if (Test-Path ".\gradlew.bat") {
    .\gradlew.bat --stop
}
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue

Write-Host "2. Purging Gradle Caches and Daemons..." -ForegroundColor Cyan
$gradleProfileDir = "$env:USERPROFILE\.gradle"
if (Test-Path "$gradleProfileDir\caches") { Remove-Item -Recurse -Force "$gradleProfileDir\caches" -ErrorAction SilentlyContinue }
if (Test-Path "$gradleProfileDir\daemon") { Remove-Item -Recurse -Force "$gradleProfileDir\daemon" -ErrorAction SilentlyContinue }
if (Test-Path "$gradleProfileDir\wrapper\dists") { Remove-Item -Recurse -Force "$gradleProfileDir\wrapper\dists" -ErrorAction SilentlyContinue }

Write-Host "3. Pinning Kotlin to 1.9.22..." -ForegroundColor Cyan
$gradlePropsPath = "d:\kabadiman\apps\partner\android\gradle.properties"
$content = Get-Content $gradlePropsPath
if ($content -notmatch "kotlinVersion") {
    Add-Content $gradlePropsPath "`nkotlinVersion=1.9.22"
}
else {
    (Get-Content $gradlePropsPath) -replace "^kotlinVersion=.*", "kotlinVersion=1.9.22" | Set-Content $gradlePropsPath
}

Write-Host "4. Downgrading Gradle wrapper to 8.7..." -ForegroundColor Cyan
$wrapperPropsPath = "d:\kabadiman\apps\partner\android\gradle\wrapper\gradle-wrapper.properties"
(Get-Content $wrapperPropsPath) -replace "gradle-[0-9\.]+-bin\.zip", "gradle-8.7-bin.zip" | Set-Content $wrapperPropsPath

Write-Host "5. Cleaning the Android build..." -ForegroundColor Cyan
Set-Location "d:\kabadiman\apps\partner\android"
.\gradlew.bat clean

Write-Host "6. Reinstalling node_modules..." -ForegroundColor Cyan
Set-Location "d:\kabadiman\apps\partner"
Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
npm install

Write-Host "7 & 8. Rebuilding Expo app with cleared cache and fresh install..." -ForegroundColor Cyan
npx expo run:android --clear

Write-Host "✅ Fix Complete! App should now be running on your emulator." -ForegroundColor Green
