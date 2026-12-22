# RYoutube

RYoutube is a personal Android app that opens the mobile YouTube website in Mozilla GeckoView. It bundles uBlock Origin and app-specific player helpers. It does not require another browser or a system VPN.

## Features

- Full-screen mobile YouTube website and Google-managed sign-in
- GeckoView 153.0.20260730155536
- Bundled uBlock Origin 1.78.0 and YouTube player helpers
- Background playback and player controls, subject to website and Android behavior
- SponsorBlock support for community-submitted segments

Ad filtering is best effort. This project cannot guarantee that every YouTube ad will be blocked, and YouTube changes may affect filtering or playback. SponsorBlock only skips segments submitted to its service; it does not remove sponsorships from the video itself.

## Build

1. Open this folder in Android Studio and sync Gradle.
2. Install Android SDK Platform 36 and Build Tools 36.0.0.
3. Use Android Studio's bundled JDK and build the debug APK with:

   .\gradlew.bat :app:assembleDebug

4. The APK is created at app/build/outputs/apk/debug/app-debug.apk.

The app targets Android API 35, supports API 26 and later, and builds for ARM64. Java and Kotlin bytecode targets are 17.

## Privacy

The app loads YouTube and Google pages. SponsorBlock requests segment data from sponsor.ajay.app; the service receives the network request and your IP address. See the app behavior and the service's own privacy information before use.

## Third-party notices

The bundled uBlock Origin 1.78.0 files are by Raymond Hill and contributors, licensed under GPL-3.0. Its license is included at app/src/main/assets/ublock/LICENSE.txt; upstream source is available at https://github.com/gorhill/uBlock/tree/1.78.0.

Mozilla GeckoView is provided under Mozilla's applicable open-source licenses. See https://mozilla.github.io/geckoview/ and the dependency metadata for license details.

## Scope

This repository contains the Android project source and build configuration. APKs and generated build files are not committed; build locally using the steps above.
