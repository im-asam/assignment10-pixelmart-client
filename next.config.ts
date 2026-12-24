import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images:{remotePatterns:[
    {protocol:"https",hostname:"images.unsplash.com"},
    {protocol:"https",hostname:"i.ibb.co"},
    {protocol:"https",hostname:"lh3.googleusercontent.com"},
    {protocol:"https",hostname:"*.googleusercontent.com"},
  ]},
  turbopack:{rules:{"*.css":{loaders:["@tailwindcss/turbopack"],as:"*.css"}}},
};
export default nextConfig;
