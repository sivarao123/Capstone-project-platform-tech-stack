export function isLocalDemoHost(host) {
  if (process.env.NODE_ENV !== 'development' || typeof host !== 'string') {
    return false;
  }

  const match = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::([1-9]\d{0,4}))?$/i.exec(host);
  return Boolean(match && (!match[1] || Number(match[1]) <= 65535));
}
