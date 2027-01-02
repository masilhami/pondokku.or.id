const liveHosts = new Set(['www.pondokku.or.id','pondokku.or.id']);
export function isLiveHost(hostname: string) {
  return liveHosts.has(hostname.toLowerCase());
}
