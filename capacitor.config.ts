import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.harelogic.sunmeadowfarm',
  appName: 'Sunmeadow Farm',
  webDir: 'dist',
  backgroundColor: '#cce7f6',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#cce7f6',
  },
};

export default config;
