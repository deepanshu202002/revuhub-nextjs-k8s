/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      "revuhub.s3.ap-south-1.amazonaws.com",
      "revuhub-images.s3.ap-south-1.amazonaws.com",
      "images.unsplash.com",
      "lh3.googleusercontent.com", // <-- Google profile image domain
      "res.cloudinary.com", // <-- useful for future uploads
    ],
  },
};

export default nextConfig;
