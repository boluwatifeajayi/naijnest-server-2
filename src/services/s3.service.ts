import { PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { s3Client } from '../config/s3';
import { ENV } from '../config/env';

export const uploadFile = async (fileBuffer: Buffer, key: string, mimetype: string): Promise<string> => {
    const command = new PutObjectCommand({
        Bucket: ENV.AWS_S3_BUCKET,
        Key: key,
        Body: fileBuffer,
        ContentType: mimetype,
    });

    await s3Client.send(command);
    return `https://${ENV.AWS_S3_BUCKET}.s3.${ENV.AWS_REGION}.amazonaws.com/${key}`;
};

export const deleteFile = async (key: string): Promise<void> => {
    const command = new DeleteObjectCommand({
        Bucket: ENV.AWS_S3_BUCKET,
        Key: key,
    });

    await s3Client.send(command);
};

export const deleteMultipleFiles = async (keys: string[]): Promise<void> => {
    if (!keys || keys.length === 0) return;
    const command = new DeleteObjectsCommand({
        Bucket: ENV.AWS_S3_BUCKET,
        Delete: {
            Objects: keys.map((key) => ({ Key: key })),
        },
    });

    await s3Client.send(command);
};

export const extractKeyFromUrl = (url: string): string => {
    const parts = url.split('.amazonaws.com/');
    return parts.length > 1 ? parts[1] : url;
};
