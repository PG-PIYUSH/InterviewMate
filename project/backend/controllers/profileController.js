const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const path = require('path');

const REGION = process.env.AWS_REGION || 'eu-north-1';
const BUCKET = process.env.S3_BUCKET_NAME;
const s3Client = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  }
});

function sanitizeFilename(name = '') {
  return name.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-_.]/g, '').toLowerCase();
}

async function uploadResumeToS3(fileBuffer, filename, mimeType, userId) {
  const timestamp = Date.now();
  const safeName = sanitizeFilename(filename);
  const key = `${userId}/resumes/${timestamp}-${safeName}`;

  const putParams = {
    Bucket: BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
    ACL: 'public-read' // for testing public bucket; remove for private buckets
  };

  const command = new PutObjectCommand(putParams);
  try {
    await s3Client.send(command);
  } catch (err) {
    // Handle PermanentRedirect when bucket is in a different region than configured
    const isPermanentRedirect = err && (err.Code === 'PermanentRedirect' || err.$metadata?.httpStatusCode === 301);
    const bucketRegion = err?.$response?.headers?.['x-amz-bucket-region'] || err?.$response?.headers?.['x-amz-bucket-region'.toLowerCase()];
    if (isPermanentRedirect && bucketRegion) {
      console.warn(`PermanentRedirect detected, retrying with region=${bucketRegion}`);
      const retryClient = new S3Client({ region: bucketRegion });
      await retryClient.send(command);
    } else {
      throw err;
    }
  }

  const region = 'eu-north-1' || 'us-east-1';
  let publicUrl;
  if (region === 'us-east-1') {
    publicUrl = `https://${BUCKET}.s3.amazonaws.com/${encodeURIComponent(key)}`;
  } else {
    publicUrl = `https://${BUCKET}.s3.${region}.amazonaws.com/${encodeURIComponent(key)}`;
  }
  return { key, url: publicUrl };
}

module.exports = {
  uploadResumeToS3
};