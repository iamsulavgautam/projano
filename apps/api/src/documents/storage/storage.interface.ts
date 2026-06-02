export interface StoredFile {
  storagePath: string;
  publicUrl: string;
}

/**
 * Storage provider contract.
 * LocalStorageService implements this for disk storage.
 * Swap the provider token to switch to S3-compatible storage later.
 */
export interface IStorageProvider {
  store(file: Express.Multer.File, subDir?: string): Promise<StoredFile>;
  delete(storagePath: string): Promise<void>;
  getUrl(storagePath: string): string;
}

export const STORAGE_PROVIDER = 'STORAGE_PROVIDER';
