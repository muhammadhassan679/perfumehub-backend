const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const env = require('../config/env');

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

async function uploadImage(buffer, originalName = 'perfume.jpg') {
  if (isConfigured) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'perfumehub/products' },
        (err, result) => {
          if (err) return reject(err);
          return resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );
      stream.end(buffer);
    });
  }

  const publicId = `local_${crypto.randomBytes(8).toString('hex')}`;
  return {
    url: `https://placehold.co/600x600?text=${encodeURIComponent(originalName)}`,
    publicId,
  };
}

async function deleteImage(publicId) {
  if (isConfigured && publicId && !publicId.startsWith('local_')) {
    await cloudinary.uploader.destroy(publicId);
  }
}

module.exports = { uploadImage, deleteImage };
