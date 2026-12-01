import { Alert, Platform } from 'react-native';

/**
 * Dialogos de confirmacao e aviso.
 *
 * No iOS e no Android usa o `Alert` nativo. Na web o `Alert` do
 * react-native-web nao faz nada, entao caimos no dialogo do navegador —
 * assim o preview no Windows continua utilizavel.
 */

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function confirmAction({
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
}: ConfirmOptions): Promise<boolean> {
  if (Platform.OS === 'web') {
    const text = message === undefined ? title : `${title}\n\n${message}`;
    return Promise.resolve(globalThis.confirm(text));
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      {
        text: confirmLabel,
        style: destructive ? 'destructive' : 'default',
        onPress: () => resolve(true),
      },
    ]);
  });
}

export function notify(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    globalThis.alert(message === undefined ? title : `${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

/** Mensagem de erro curta a partir de um `unknown` vindo de um catch. */
export function errorMessage(error: unknown, fallback = 'Tente novamente.'): string {
  return error instanceof Error && error.message !== '' ? error.message : fallback;
}
