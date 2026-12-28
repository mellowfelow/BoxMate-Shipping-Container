import { Redis } from '@upstash/redis';

function getUpstashCredentials(): { url: string; token: string } | null {
  const env = process.env;

  const pairs = [
    { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN },
    { url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN },
    { url: env.STORAGE_REST_API_URL, token: env.STORAGE_REST_API_TOKEN },
    { url: env.STORAGE_KV_REST_API_URL, token: env.STORAGE_KV_REST_API_TOKEN },
    { url: env.UPSTASH_REDIS_KV_REST_API_URL, token: env.UPSTASH_REDIS_KV_REST_API_TOKEN },
  ];

  for (const p of pairs) {
    if (p.url && p.token) {
      return { url: p.url, token: p.token };
    }
  }

  return null;
}

const creds = getUpstashCredentials();

export const redis: Redis | null = creds
  ? new Redis({
      url: creds.url,
      token: creds.token,
    })
  : null;
