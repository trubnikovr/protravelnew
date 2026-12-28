# Android release with Fastlane

The Android application ID is `com.caravantur`. Fastlane builds a signed AAB
and can upload a draft to the Google Play internal testing track. iOS release
automation is not configured. Use Node from `.nvmrc`, JDK 17, Ruby 3.3 or newer,
the Android SDK and the root npm dependencies. The Fastlane bundle is separate
from the CocoaPods Gemfile.

Android includes Firebase configuration for the `caravantur` project and the
Firebase Cloud Messaging SDK. This initializes Firebase on Android; device
token registration, notification permissions, and server-side push delivery
are not yet implemented. iOS Firebase configuration is not yet set up.

The Android Gradle configuration resolves the Hermes compiler from the root
workspace `node_modules`, so release bundling works with the monorepo layout.

Create the app in Google Play Console and complete the required store setup.
Keep the Android upload keystore backed up securely outside the repository:
losing it can prevent future updates. Google Play App Signing uses an upload
key for delivery; follow the Play Console instructions for its setup. Never
commit the keystore, its passwords, or the Google service account JSON.

For a local build, set `API_BASE_URL` in `apps/mobile/.env` to the public HTTPS
API URL including `/api/v1`, and optionally set the public `SENTRY_DSN`.
These values are embedded in the app. Set the following environment variables
in your shell using your secure credential store:

- `ANDROID_KEYSTORE_PATH` — absolute path to the upload keystore.
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` —
  the keystore password, key alias and key password.
- `ANDROID_VERSION_CODE` — a positive integer greater than the version code
  of every previous Play upload. Update `versionName` and the mobile package
  version together when releasing a new app version.
- `PLAY_SERVICE_ACCOUNT_JSON` — path to the Google Play API service account
  JSON for the upload lane. Grant the service account the necessary access in
  Play Console and enable the Google Play Developer API.
- `SENTRY_AUTH_TOKEN` — optional, for uploading JavaScript source maps.

Run from `apps/mobile/fastlane`:

```sh
bundle install
bundle exec fastlane android build
# When ready to upload a draft to internal testing:
bundle exec fastlane android internal
# Or upload a draft to the closed testing track:
bundle exec fastlane android closed
```

The closed testing lane targets the `alpha` track by default. Set
`PLAY_CLOSED_TRACK` to the Google Play API identifier of an existing custom
closed testing track to use that track instead. Configure the track and its
testers in Play Console, then complete the required steps there to make the
draft available to testers.

The bundle is written to `apps/mobile/android/app/build/outputs/bundle/release/`.
Neither lane uses the debug key. The first Play upload may need to be completed
in Play Console before API uploads are available. A draft upload still requires
the appropriate Play Console steps before testers can access it.

## GitHub Actions

The manually triggered **Android release** workflow takes a new version code.
By default it only builds and retains the signed AAB as a GitHub Actions artifact
for seven days. Enable `upload_to_play` to also upload a draft to internal testing.
Configure repository secrets:

- `ANDROID_KEYSTORE_BASE64` — base64 of the upload keystore file.
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` — complete service account JSON, required
  only for uploads.
- `SENTRY_AUTH_TOKEN` — optional Sentry source map upload token.

Configure repository variables `ANDROID_API_BASE_URL` (public HTTPS API URL)
and optionally `ANDROID_SENTRY_DSN`. The workflow writes signing and service
account files into the runner's temporary directory; it never commits them.
Treat access to workflow dispatch, artifacts and repository secrets as release
access. Configure internal testers and publish the draft in Play Console.
