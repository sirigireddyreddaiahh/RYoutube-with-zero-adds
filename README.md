# RYoutube

RYoutube is a personal Android app that opens the mobile YouTube website in Mozilla GeckoView. It bundles uBlock Origin and app-specific player helpers. It does not require another browser or a system VPN.

## Features

- Full-screen mobile YouTube website and Google-managed sign-in
- GeckoView 153.0.20260730155536
- Bundled uBlock Origin 1.78.0 and YouTube player helpers
- Background playback and player controls, subject to website and Android behavior
- SponsorBlock support for community-submitted segments

Ad filtering is best effort. This project cannot guarantee that every YouTube ad will be blocked, and YouTube changes may affect filtering or playback. SponsorBlock only skips segments submitted to its service; it does not remove sponsorships from the video itself.

## How the app works

![RYoutube request and player filtering flow](docs/images/ryoutube-architecture.svg)

1. **Open YouTube in the app.** RYoutube starts GeckoView and loads the mobile YouTube site in a single app window. The YouTube page, account, feed, and player are served by YouTube; this app is a web wrapper, not Google's native YouTube app.
2. **Check web requests.** The bundled uBlock Origin extension applies its enabled network filters to requests made by this GeckoView session. A matching request can be stopped before it loads. Requests that do not match a filter continue; filtering is limited to this app's GeckoView session and does not affect other apps.
3. **Clean up page elements.** YouTube-specific CSS hides known ad slots and promoted cards in the page. These rules depend on YouTube's current page markup and can miss elements or hide the wrong thing after site changes.
4. **Handle a marked player ad.** A small helper watches the player for YouTube's ad-state markers. If it sees one, it tries a visible skip button; otherwise it mutes the marked clip and speeds up short clips while the marker remains. This fallback can miss ads and may stop working when YouTube changes its player.
5. **Skip submitted sponsor segments.** For a video, SponsorBlock looks up community-submitted sponsor/self-promotion timestamps using a 4-hex-character prefix of a SHA-256 video-ID hash. If matching timestamps are returned, the app seeks over those marked portions. This sends a request to sponsor.ajay.app, which can see the request and your IP address. Missing or incorrect submissions can cause missed or incorrect skips.

### What this can and cannot remove

| Content | How RYoutube handles it |
| --- | --- |
| Known network ad requests | uBlock Origin blocks requests that match enabled filter rules |
| Page banners and promoted cards | CSS hides known ad elements in the YouTube page |
| Clearly marked skippable player ads | The helper tries the visible skip control |
| Clearly marked short player ads without a usable skip control | The helper mutes and speeds up the clip; it does not claim to remove it |
| Sponsor read or promotion recorded inside the video | SponsorBlock may seek past a community-submitted segment; it is not an ad-network filter |
| New, personalized, or stream-stitched ads | May not match filters or player markers and may still appear |

**There is no “zero ads” guarantee.** YouTube controls the page and player and can change delivery or markup at any time. Tests that observe no ad only establish that none appeared in those tested sessions; they do not prove that every possible ad is blocked.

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
