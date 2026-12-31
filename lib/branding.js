// ──────────────────────────────────────────────
//  RJ SIYAM — Official Branding
//  SIYAM ALL API • github.com/RJsiyam-xpro/siyam-all-api
// ──────────────────────────────────────────────
const BRAND = {
  name: 'RJ Siyam',
  apiName: 'SIYAM API',
  fullName: 'RJ Siyam All API',
  tagline: 'YouTube Download • AI Chat • AI Image • AI Voice — One Powerful API',
  creator: 'RJ Siyam',
  github: 'https://github.com/RJsiyam-xpro/siyam-all-api',
  poweredBy: 'RJ Siyam • siyam-all-api',
  version: '2.0.0',
};

function brandObject() {
  return {
    creator: BRAND.creator,
    branding: {
      name: BRAND.name,
      apiName: BRAND.apiName,
      poweredBy: BRAND.poweredBy,
      github: BRAND.github,
    },
  };
}

function applyBranding(res) {
  res.setHeader('X-Powered-By', 'RJ Siyam - SIYAM ALL API');
  res.setHeader('X-Api-Name', BRAND.apiName);
  return res;
}

module.exports = { BRAND, brandObject, applyBranding };
