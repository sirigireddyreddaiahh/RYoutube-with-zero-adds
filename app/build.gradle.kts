plugins { id("com.android.application") }
android {
 namespace = "com.personal.tubeshield"
 compileSdk = 36
 defaultConfig {
  applicationId = "com.personal.tubeshield"
  minSdk = 26
  targetSdk = 35
  versionCode = 10
  versionName = "1.7"
  ndk { abiFilters += listOf("arm64-v8a") }
 }
 packaging { jniLibs.useLegacyPackaging = true }
 androidResources { ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~" }
 compileOptions {
  sourceCompatibility = JavaVersion.VERSION_17
  targetCompatibility = JavaVersion.VERSION_17
 }
}
dependencies {
 implementation("androidx.activity:activity-ktx:1.10.1")
 implementation("org.mozilla.geckoview:geckoview:153.0.20260730155536")
}
