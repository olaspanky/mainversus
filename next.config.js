const { withNextVideo } = require('next-video/process')

/**

* @type {import('next').NextConfig}

*/
const nextConfig = {
  // output: 'export',
  images: { unoptimized: true }
  };
  module.exports = withNextVideo(nextConfig);
