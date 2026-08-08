const allowedResultHosts = ["amazonaws.com", "makeupar.com", "supabase.co"];

export function parseAllowedResultUrl(value: string) {
  const url = new URL(value);
  const allowed = url.protocol === "https:" && allowedResultHosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  if (!allowed) throw new Error("The preview URL is not from an approved image host.");
  return url;
}
