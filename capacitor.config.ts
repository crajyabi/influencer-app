import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aurastudio.app',
  appName: 'Aura Studio',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // In Capacitor, we can set an optional URL to load the app directly from your live server:
    // url: "https://ais-pre-foxgi6ncfbgoomk53xjsab-820175502574.asia-east1.run.app",
    // cleartext: true
  },
  plugins: {
    // Standard Capacitor plugin configurations can go here
  }
};

export default config;
