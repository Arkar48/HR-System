import { randomInt } from 'crypto';
import * as bcrypt from 'bcrypt';

const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

export const PASSWORD_MAX_LENGTH = 6;

export function generateTempPassword(length = PASSWORD_MAX_LENGTH): string {
  return Array.from({ length }, () => PASSWORD_CHARS[randomInt(PASSWORD_CHARS.length)]).join(
    '',
  );
}

export function generateOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function hashSecret(value: string): Promise<string> {
  return bcrypt.hash(value, 10);
}

export function compareSecret(value: string, hash: string): Promise<boolean> {
  if (!hash) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(value, hash);
}
