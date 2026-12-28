import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync, renameSync, unlinkSync } from 'fs';
import { extname, join, normalize, relative, resolve } from 'path';
import { diskStorage, Options } from 'multer';

export const ATTACHMENT_ROOT = join(process.cwd(), 'attachment');
export const ATTACHMENT_INCOMING = join(ATTACHMENT_ROOT, '_incoming');

export const ALLOWED_ATTACHMENT_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.txt',
];

export const ATTACHMENT_MAX_SIZE = 10 * 1024 * 1024;
export const ATTACHMENT_MAX_FILES = 10;

export function ensureAttachmentFolders(): void {
  mkdirSync(ATTACHMENT_INCOMING, { recursive: true });
}

export function attachmentExtension(originalName: string): string {
  return extname(originalName).toLowerCase();
}

export function isAllowedAttachment(originalName: string): boolean {
  return ALLOWED_ATTACHMENT_EXTENSIONS.includes(
    attachmentExtension(originalName),
  );
}

export const attachmentMulterOptions: Options = {
  storage: diskStorage({
    destination: (_req, _file, callback) => {
      ensureAttachmentFolders();
      callback(null, ATTACHMENT_INCOMING);
    },
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${attachmentExtension(file.originalname)}`);
    },
  }),
  limits: {
    fileSize: ATTACHMENT_MAX_SIZE,
    files: ATTACHMENT_MAX_FILES,
  },
  fileFilter: (_req, file, callback) => {
    if (!isAllowedAttachment(file.originalname)) {
      callback(
        new BadRequestException(
          `File type ${attachmentExtension(file.originalname) || 'unknown'} is not allowed. Allowed: ${ALLOWED_ATTACHMENT_EXTENSIONS.join(', ')}`,
        ),
      );
      return;
    }
    callback(null, true);
  },
};

export function moveIncomingFile(
  incomingFilename: string,
  employeeId: string,
): string {
  const employeeDir = join(ATTACHMENT_ROOT, employeeId);
  mkdirSync(employeeDir, { recursive: true });
  const storedName = incomingFilename;
  const from = join(ATTACHMENT_INCOMING, incomingFilename);
  const to = join(employeeDir, storedName);
  renameSync(from, to);
  return join('attachment', employeeId, storedName);
}

export function absoluteAttachmentPath(relativePath: string): string {
  const resolved = resolve(process.cwd(), relativePath);
  const root = resolve(ATTACHMENT_ROOT);
  const relativeToRoot = relative(root, resolved);
  if (relativeToRoot.startsWith('..') || normalize(relativeToRoot) === '..') {
    throw new BadRequestException('Invalid attachment path');
  }
  return resolved;
}

export function deleteAttachmentFile(relativePath: string): void {
  const abs = absoluteAttachmentPath(relativePath);
  if (existsSync(abs)) {
    unlinkSync(abs);
  }
}

export function deleteIncomingFile(filename: string): void {
  const abs = join(ATTACHMENT_INCOMING, filename);
  if (existsSync(abs)) {
    unlinkSync(abs);
  }
}
