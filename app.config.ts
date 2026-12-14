import { ExpoConfig, ConfigContext } from 'expo/config';

// Las variables EXPO_PUBLIC_* se leen del entorno (.env local o secrets en CI).
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'C-1%',
  slug: 'c1pct',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'c1pct',
  userInterfaceStyle: 'dark',
  icon: './assets/icon.png',
  backgroundColor: '#0E0E10',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#0E0E10',
  },
  android: {
    package: 'com.c1pct.app',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0E0E10',
    },
  },
  ios: {
    bundleIdentifier: 'com.c1pct.app',
    supportsTablet: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-build-properties',
      { android: { compileSdkVersion: 34, targetSdkVersion: 34, minSdkVersion: 24 } },
    ],
    './plugins/withReleaseSigning.js',
  ],
  experiments: { typedRoutes: false },
  extra: {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  },
});
