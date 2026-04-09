import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import path from 'path';

const s3 = new S3Client({
    region: process.env.S3_REGION,
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY,
        secretAccessKey: process.env.S3_SECRET_KEY,
    },
});

const BUCKET = process.env.S3_BUCKET;
const CLOUDFRONT_URL = process.env.CLOUDFRONT_URL;

/**
 * Upload a file buffer to S3.
 *
 * @param {Buffer}  buffer       - File buffer from multer memoryStorage
 * @param {string}  originalname - Original filename from the upload
 * @param {string}  mimetype     - MIME type of the file
 * @param {string}  folder       - S3 folder/prefix, e.g. 'video-thumbnails'
 * @returns {Promise<{ s3Key: string, url: string }>}
 */
export const uploadToS3 = async (buffer, originalname, mimetype, folder = 'uploads') => {
    const ext = path.extname(originalname);
    let baseName = path.basename(originalname, ext)
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9._-]/g, '')
        .trim() || 'file';

    const timestamp = Date.now();
    const s3Key = `${folder}/${baseName}_${timestamp}${ext}`;

    const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: s3Key,
        Body: buffer,
        ContentType: mimetype,
    });

    await s3.send(command);

    // Return both the S3 key (for deletion later) and the public CloudFront URL
    const url = `${CLOUDFRONT_URL}/${s3Key}`;
    return { s3Key, url };
};

/**
 * Delete a file from S3 by its key.
 *
 * @param {string} s3Key - The S3 object key to delete
 * @returns {Promise<void>}
 */
export const deleteFromS3 = async (s3Key) => {
    if (!s3Key) return;

    const command = new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: s3Key,
    });

    await s3.send(command);
};

/**
 * Extract the S3 key from a CloudFront URL.
 * e.g. "https://d8qm42w6jha00.cloudfront.net/video-thumbnails/foo_123.jpg"
 *      → "video-thumbnails/foo_123.jpg"
 *
 * @param {string} cloudfrontUrl
 * @returns {string|null}
 */
export const extractS3KeyFromUrl = (cloudfrontUrl) => {
    if (!cloudfrontUrl) return null;
    try {
        const url = new URL(cloudfrontUrl);
        // pathname starts with '/', strip the leading slash
        return url.pathname.replace(/^\//, '');
    } catch {
        return null;
    }
};