import { UserEntity } from 'src/db/entities/user.entity';

// This is our abstract "token" for dependency injection
export const UPLOAD_SERVICE = 'UploadService';

export interface UploadServiceInterface {
  uploadToStorage(ContentType: string, Body: any, user?: UserEntity): Promise<string>;

  generateSignedUrl(Key: string, expiresIn: number): Promise<string>;

  fetchUploadedResource(url: string): Promise<string>;
}
