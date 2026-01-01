import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import { Readable } from 'stream';

import { UploadServiceInterface } from './upload.interface';
import { BlobStorageProvider } from '../../db/entities/upload.entity';
import { UserEntity } from '../../db/entities/user.entity';
import { config as appConfig } from '../../config/app.config';
import { UploadRepository } from 'src/db/repositories/upload.repository';
import { bufferToStream } from 'src/helpers';

@Injectable()
export class CloudinaryUploadService implements UploadServiceInterface {
  private readonly resourceUrlLimitSeconds: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly uploadRepository: UploadRepository,
  ) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
    const config = appConfig();
    this.resourceUrlLimitSeconds = config.resourceUrlLimit ?? 60;
  }

  async uploadToStorage(ContentType: string, Body: any, user?: UserEntity): Promise<string> {
    const resourceType =
      ContentType.includes('pdf') && ContentType.includes('application') ? 'raw' : 'auto';
    const uploadOptions: any = {
      resource_type: resourceType, // Cloudinary will attempt to automatically detect the resource type
      // folder: 'user_uploads', // Optional: specify a folder in Cloudinary
    };

    // ContentType could be used to give hints, e.g. for 'format' or 'resource_type' if 'auto' is not sufficient
    // if (ContentType?.startsWith('image/')) uploadOptions.resource_type = 'image';
    // else if (ContentType?.startsWith('video/')) uploadOptions.resource_type = 'video';

    let uploadPromise: Promise<UploadApiResponse>;

    if (typeof Body === 'string') {
      // File path, data URI, or remote URL
      uploadPromise = cloudinary.uploader.upload(Body, uploadOptions);
    } else if (Buffer.isBuffer(Body)) {
      uploadPromise = new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error: UploadApiErrorResponse, result) => {
            if (error) return reject(new Error(String(error?.message)));
            if (!result) return reject(new Error('Cloudinary upload failed: no result returned.'));
            resolve(result);
          },
        );
        bufferToStream(Body).pipe(stream);
      });
    } else if (Body instanceof Readable) {
      uploadPromise = new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error: UploadApiErrorResponse, result) => {
            if (error) return reject(new Error(String(error?.message)));
            if (!result) return reject(new Error('Cloudinary upload failed: no result returned.'));
            resolve(result);
          },
        );
        Body.pipe(stream);
      });
    } else {
      throw new Error(
        'Unsupported Body type for upload. Must be a file path, data URI, Buffer, or ReadableStream.',
      );
    }

    const result = await uploadPromise;

    const expiresAtTimestamp = Math.floor(Date.now() / 1000) + this.resourceUrlLimitSeconds;

    const signedUrl = cloudinary.url(result.public_id, {
      sign_url: true,
      secure: true,
      expires_at: expiresAtTimestamp,
      resource_type: result.resource_type,
      version: result.version,
    });

    const newUpload = this.uploadRepository.create({
      type: BlobStorageProvider.cloudinary,
      key: result.public_id, // This is the Cloudinary public_id
      url: signedUrl,
      userId: user?.id,
      // resource_type: result.resource_type,
      // version: result.version?.toString(),
    });
    await this.uploadRepository.save(newUpload);

    return signedUrl;
  }

  async generateSignedUrl(Key: string, expiresIn: number): Promise<string> {
    // Key is the public_id
    // For robust signing, resource_type and version are needed.
    // Ideally, these are stored in UploadEntity.
    const upload = await this.uploadRepository.findOne({
      where: { key: Key, type: BlobStorageProvider.cloudinary },
    });

    let resourceType: string | undefined; // = 'image'; // Default if not found/stored
    let version: string | number | undefined;

    if (upload) {
      // If UploadEntity stores resource_type and version, use them:
      // resourceType = upload.resource_type;
      // version = upload.version;

      // Fallback: try to parse from stored URL (less reliable)
      if (upload.url && (!resourceType || !version)) {
        try {
          const urlParts = new URL(upload.url).pathname.split('/');
          // Example: /<cloud_name>/<resource_type>/<delivery_type>/v<version>/<public_id>
          // This parsing is basic and might need adjustment based on your URL structure
          const vPartIndex = urlParts.findIndex(
            (part) => part.startsWith('v') && /v\d+/.test(part),
          );
          if (vPartIndex > 1) {
            if (!resourceType) resourceType = urlParts[vPartIndex - 2];
            if (!version) version = urlParts[vPartIndex].substring(1);
          }
        } catch (e) {
          console.warn(
            `Could not parse resource_type/version from stored URL for key ${Key}: ${e.message}`,
          );
        }
      }
    }

    // If still not determined, default resourceType. This might be risky if not 'image'.
    if (!resourceType) resourceType = 'image';

    const options: any = {
      sign_url: true,
      secure: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresIn,
      resource_type: resourceType,
    };
    if (version) {
      options.version = version;
    }

    return cloudinary.url(Key, options);
  }

  async fetchUploadedResource(url: string): Promise<string> {
    // This method interprets "fetchUploadedResource" as "get a fresh, valid, signed URL for the resource identified by the input URL".
    // It parses the public_id (and attempts to find resource_type/version) from the input URL,
    // then generates a new signed URL with the default expiration.

    let publicId: string | undefined;
    let resourceType: string | undefined; // = 'image'; // Default
    let version: string | undefined;

    try {
      const parsed = new URL(url);
      const pathSegments = parsed.pathname.split('/').filter(Boolean); // Filter out empty segments

      // Typical Cloudinary path: <cloud_name>/<resource_type>/<delivery_type>/[transformations.../]v<version>/<public_id_with_potential_folders_and_extension>
      // This parsing is a heuristic and might need refinement for complex URLs or if public_id contains many slashes.

      // Attempt to extract public_id (often the last segment, removing extension)
      let potentialPublicIdWithExt = pathSegments[pathSegments.length - 1];
      if (pathSegments.length > 3 && pathSegments[pathSegments.length - 2].startsWith('v')) {
        // Check if version is before public_id
        potentialPublicIdWithExt = pathSegments[pathSegments.length - 1];
        version = pathSegments[pathSegments.length - 2].substring(1);
        resourceType = pathSegments[pathSegments.length - 4]; // Heuristic
      } else {
        // Simpler heuristic if no clear version segment before last
        const lastDot = potentialPublicIdWithExt?.lastIndexOf('.');
        publicId =
          lastDot > 0 ? potentialPublicIdWithExt.substring(0, lastDot) : potentialPublicIdWithExt;
      }
      if (potentialPublicIdWithExt && !publicId) {
        // If publicId wasn't set by simpler heuristic
        const lastDot = potentialPublicIdWithExt.lastIndexOf('.');
        publicId =
          lastDot > 0 ? potentialPublicIdWithExt.substring(0, lastDot) : potentialPublicIdWithExt;
      }

      // Try to find resource_type if not already found
      if (!resourceType && pathSegments.length > 1) {
        if (['image', 'video', 'raw'].includes(pathSegments[1])) {
          resourceType = pathSegments[1];
        }
      }

      if (!publicId) {
        // Fallback: if URL is not parsable in a known Cloudinary structure, assume the input 'url' string IS the public_id.
        console.warn(
          `Could not reliably parse public_id from URL "${url}". Assuming input string is the public_id.`,
        );
        publicId = url;
      }
    } catch (e) {
      // If URL parsing fails, assume the input 'url' string IS the public_id.
      console.warn(
        `URL parsing failed for "${url}": ${e.message}. Assuming input string is the public_id.`,
      );
      publicId = url;
    }

    if (!publicId) {
      throw new Error(`Could not determine public_id from the provided URL: ${url}`);
    }

    // If resourceType or version couldn't be parsed from URL, generateSignedUrl will try to fetch from DB or use defaults.
    // Passing explicitly parsed ones if available:
    // const freshSignedUrl = await this.generateSignedUrl(publicId, this.resourceUrlLimitSeconds);

    // To be more precise if parsed from URL:
    const freshSignedUrl = cloudinary.url(publicId, {
      sign_url: true,
      secure: true,
      expires_at: Math.floor(Date.now() / 1000) + this.resourceUrlLimitSeconds,
      resource_type: resourceType || 'image', // Default if not parsed
      version: version, // Pass if parsed
    });

    return freshSignedUrl;
  }
}
