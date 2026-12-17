export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  if (url.hostname.toLowerCase() !== 'www.yicinflatables.com') return context.next();

  url.hostname = 'yicinflatables.com';
  return new Response(null, {
    status: 301,
    headers: {
      location: url.toString(),
      'cache-control': 'public, max-age=3600',
      'strict-transport-security': 'max-age=31536000; includeSubDomains',
    },
  });
};
