import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nocturna.cripta',
  appName: 'Nocturna: Sobreviventes da Cripta',
  webDir: 'dist',
  backgroundColor: '#090D14',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#090D14',
  },
};

export default config;
