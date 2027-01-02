const GEO_HEADER_KEYS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'cloudfront-viewer-country',
  'x-country-code',
  'x-geo-country',
] as const;

export function detectCountryCode(hdrs: Headers): string {
  for (const key of GEO_HEADER_KEYS) {
    const val = hdrs.get(key)?.trim().toUpperCase();
    if (val && val !== 'XX' && val !== 'T1' && /^[A-Z]{2}$/.test(val)) {
      return val;
    }
  }
  return 'IN';
}

export function isIndiaCountry(countryCode?: string | null): boolean {
  if (!countryCode) return true;
  const normalized = countryCode.trim().toUpperCase();
  return normalized === 'IN' || normalized === 'INDIA';
}
