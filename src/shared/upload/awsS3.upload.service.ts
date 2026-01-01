import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import * as moment from 'moment';

import { config as appConfig } from 'src/config/app.config';
import { UserEntity } from 'src/db/entities/user.entity';
import { UploadRepository } from 'src/db/repositories/upload.repository';
import { UploadEntity } from 'src/db/entities/upload.entity';
import { sha512 } from 'src/helpers';
import { ConfigService } from '@nestjs/config';
import { UploadServiceInterface } from './upload.interface';

@Injectable()
export class AWSService implements UploadServiceInterface {
  private readonly s3: AWS.S3;
  private readonly resourceUrlLimitSeconds: number;

  constructor(
    private readonly uploadRepository: UploadRepository,
    private readonly configService: ConfigService,
  ) {
    const config = appConfig();
    this.resourceUrlLimitSeconds = config.resourceUrlLimit ?? 60;

    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEYID,
      secretAccessKey: process.env.AWS_ACCESS_SECRET,
      signatureVersion: process.env.SIGNATURE_VERSION,
      region: process.env.AWS_REGION,
    });
  }

  async uploadToStorage(ContentType: string, Body: any, user?: UserEntity): Promise<string> {
    try {
      let type = ContentType.split('/')[1] ?? '';
      if (type) type = '.' + type;
      const isPhoto = ContentType.includes('image');
      const key = `${isPhoto ? 'photo' : 'file'}/${user?.id || '0'}_${sha512(new Date().getTime().toString(), process.env.AWS_S3_HASH_KEY ?? '') + type}`;
      await this.s3
        .upload({
          Bucket: this.configService.get<string>('AWS_S3_BUCKET') as string,
          Body,
          Key: key,
          // ACL: 'public-read',
          ContentType,
        })
        .promise();

      const url = await this.generateSignedUrl(key, this.resourceUrlLimitSeconds);
      await this.uploadRepository.save({
        key,
        url,
        expiresAt: moment.utc().add(this.resourceUrlLimitSeconds, 'seconds').toDate(),
        userId: user?.id ?? null,
      } as Partial<UploadEntity>);
      return url;
    } catch (err: any) {
      console.log(err, 'AWS UPLOAD ERROR');
      return '';
    }
  }

  async generateSignedUrl(Key: string, expiresIn: number): Promise<string> {
    try {
      const params = {
        Expires: expiresIn,
        Bucket: process.env.AWS_S3_BUCKET,
        Key,
      };
      return await this.s3.getSignedUrlPromise('getObject', params);
    } catch (error) {
      console.error('Error generating signed URL', error);
      return '';
    }
  }

  async fetchUploadedResource(url: string) {
    try {
      const params = {
        Expires: 60,
        Bucket: process.env.AWS_S3_BUCKET,
        Key: url,
      };
      return await this.s3.getSignedUrlPromise('getObject', params);
    } catch (error) {
      console.log('Resource download error', error);
      throw error;
    }
  }
}
