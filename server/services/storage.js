import { v2 as cloudinary } from 'cloudinary'; // auto-configured from CLOUDINARY_URL

export async function uploadImage(buffer) {
  if (!process.env.CLOUDINARY_URL) return null;
  return new Promise((resolve) => {
    cloudinary.uploader
      .upload_stream({ folder: 'labellens' }, (err, r) => resolve(err ? null : r.secure_url))
      .end(buffer);
  });
}
