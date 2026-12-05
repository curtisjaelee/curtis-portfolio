/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // the old single résumé link keeps working
    return [{ source: '/curtis-lee-resume.pdf', destination: '/resume-data.pdf', permanent: false }]
  },
  async headers() {
    // embedded charts run in sandboxed iframes, so they fetch the site font cross-origin
    return [{ source: '/fonts/:file*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }]
  },
}

module.exports = nextConfig
