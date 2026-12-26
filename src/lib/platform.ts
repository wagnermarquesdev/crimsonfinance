import { Capacitor } from '@capacitor/core';

/** true dentro do app Android (Capacitor); false no navegador e no app desktop. */
export const isNative = Capacitor.isNativePlatform();

/**
 * Salva um arquivo de texto para o usuário.
 * - Navegador/desktop: download normal.
 * - Android: grava no cache do app e abre o "Compartilhar" do sistema (Drive, WhatsApp, Arquivos...),
 *   porque downloads disparados pela página não funcionam dentro da WebView.
 * Os plugins nativos são carregados só no Android, para não pesar a versão web.
 */
export async function saveTextFile(fileName: string, content: string, mime = 'application/json'): Promise<void> {
  if (isNative) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: fileName, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: fileName, files: [uri], dialogTitle: 'Salvar backup do CrimsonFinance' });
    return;
  }
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Botão "voltar" do Android: fecha o diálogo aberto; senão volta para a aba inicial; senão sai do app.
 * Retorna a função que remove o listener.
 */
export function onAndroidBack(handler: () => boolean): () => void {
  if (!isNative) return () => {};
  let remove: (() => void) | null = null;
  let cancelled = false;
  import('@capacitor/app').then(({ App }) =>
    App.addListener('backButton', () => {
      const dialog = document.querySelector('[role="dialog"]');
      if (dialog) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return;
      }
      if (!handler()) App.exitApp();
    }).then((l) => {
      if (cancelled) l.remove();
      else remove = () => l.remove();
    }),
  );
  return () => {
    cancelled = true;
    remove?.();
  };
}
