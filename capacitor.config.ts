import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.wagnermarques.crimsonfinance',
  appName: 'CrimsonFinance',
  webDir: 'dist',
  android: {
    // Fundo escuro do app: evita o "flash" branco ao abrir.
    backgroundColor: '#09090b',
  },
  plugins: {
    SystemBars: {
      // Capacitor 9: o Android afasta o app das barras do sistema sozinho (modo "native").
      insetsHandling: 'native',
      // Ícones claros na barra de status, porque o fundo do app é escuro.
      style: 'DARK',
    },
  },
};

export default config;
