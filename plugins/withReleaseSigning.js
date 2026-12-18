const { withAppBuildGradle } = require('expo/config-plugins');

// Lee RELEASE_STORE_FILE / _PASSWORD / KEY_ALIAS / KEY_PASSWORD pasados con -P a gradlew.
// Si no existen, cae a la firma debug para que el build local no falle.
module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let g = cfg.modResults.contents;
    if (g.includes('RELEASE_STORE_FILE')) return cfg;

    g = g.replace(
      /signingConfigs\s*\{\s*debug\s*\{/,
      `signingConfigs {
        release {
            if (project.hasProperty('RELEASE_STORE_FILE')) {
                storeFile file(RELEASE_STORE_FILE)
                storePassword RELEASE_STORE_PASSWORD
                keyAlias RELEASE_KEY_ALIAS
                keyPassword RELEASE_KEY_PASSWORD
            }
        }
        debug {`
    );

    g = g.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      `$1signingConfig project.hasProperty('RELEASE_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`
    );

    cfg.modResults.contents = g;
    return cfg;
  });
};
