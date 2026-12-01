import * as Crypto from 'expo-crypto';

/** Identificador unico para registros criados no dispositivo. */
export function newId(): string {
  return Crypto.randomUUID();
}
