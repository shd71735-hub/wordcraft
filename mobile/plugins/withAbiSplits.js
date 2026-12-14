const { withAppBuildGradle } = require('@expo/config-plugins');

const ABI_SPLITS_BLOCK = `
    splits {
        abi {
            reset()
            enable true
            universalApk true
            include "arm64-v8a", "armeabi-v7a", "x86_64"
        }
    }
`;

/**
 * Expo Config Plugin that enables per-ABI APK splits alongside a universal APK
 * so CI produces a lightweight standalone arm64-v8a APK for fast mobile installs.
 */
module.exports = function withAbiSplits(config) {
  return withAppBuildGradle(config, (gradleConfig) => {
    const contents = gradleConfig.modResults.contents;
    if (contents.includes('splits {')) {
      return gradleConfig;
    }
    const anchor = 'android {';
    if (!contents.includes(anchor)) {
      return gradleConfig;
    }
    gradleConfig.modResults.contents = contents.replace(
      anchor,
      `${anchor}
${ABI_SPLITS_BLOCK}`
    );
    return gradleConfig;
  });
};
