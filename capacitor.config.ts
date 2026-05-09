import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'innovatech',
  webDir: 'www',
  android: {
    // Permite que el WebView haga peticiones HTTP desde https://localhost
    allowMixedContent: true
  }
};

export default config;
