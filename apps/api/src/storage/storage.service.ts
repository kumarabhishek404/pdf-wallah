import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Storage } from '@google-cloud/storage';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { Readable } from 'stream';

@Injectable()
export class StorageService {
  private readonly localRoot = join(process.cwd(), 'uploads');
  private readonly gcs: Storage | null;
  private readonly bucketName?: string;

  constructor(private readonly config: ConfigService) {
    this.bucketName = this.config.get<string>('GCS_BUCKET') || undefined;
    const projectId = this.config.get<string>('GCS_PROJECT_ID');
    const clientEmail = this.config.get<string>('GCS_CLIENT_EMAIL');
    const privateKey = this.config.get<string>('GCS_PRIVATE_KEY')?.replace(/\\n/g, '\n');
    this.gcs =
      this.bucketName && projectId && clientEmail && privateKey
        ? new Storage({
            projectId,
            credentials: { client_email: clientEmail, private_key: privateKey },
          })
        : null;
    mkdirSync(this.localRoot, { recursive: true });
  }

  usingCloud() {
    return Boolean(this.gcs && this.bucketName);
  }

  async save(key: string, buffer: Buffer, contentType: string) {
    if (this.gcs && this.bucketName) {
      await this.gcs.bucket(this.bucketName).file(key).save(buffer, {
        contentType,
        resumable: false,
        metadata: { cacheControl: 'private, max-age=0' },
      });
      return key;
    }
    const path = join(this.localRoot, key);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, buffer);
    return key;
  }

  async stream(key: string): Promise<{ stream: Readable; contentType: string }> {
    if (this.gcs && this.bucketName) {
      const file = this.gcs.bucket(this.bucketName).file(key);
      const [exists] = await file.exists();
      if (!exists) throw new NotFoundException('File nahi mili');
      const [metadata] = await file.getMetadata();
      return {
        stream: file.createReadStream(),
        contentType: String(metadata.contentType || 'application/octet-stream'),
      };
    }
    const path = join(this.localRoot, key);
    if (!existsSync(path)) throw new NotFoundException('File nahi mili');
    const contentType = key.endsWith('.pdf')
      ? 'application/pdf'
      : key.endsWith('.png')
        ? 'image/png'
        : key.endsWith('.webp')
          ? 'image/webp'
          : 'image/jpeg';
    return { stream: createReadStream(path), contentType };
  }
}
