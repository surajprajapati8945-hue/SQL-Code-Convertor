// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
//   basePath: '/sqlmigrater',
//   trailingSlash: true,
//   assetPrefix: process.env.NODE_ENV === 'production' 
//     ? 'https://altysys-genai.centralindia.cloudapp.azure.com/sqlmigrater/' 
//     : `http://${process.env.HOST || 'localhost'}:${process.env.PORT || 3050}/sqlmigrater/`,
// }

// module.exports = nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

module.exports = nextConfig
