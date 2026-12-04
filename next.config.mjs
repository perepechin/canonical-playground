export default {
  async redirects() {
    return [
      {
        source: "/articles/canonical-urls/amp",
        destination: "/articles/canonical-urls",
        permanent: true,
      },
    ];
  },
};
