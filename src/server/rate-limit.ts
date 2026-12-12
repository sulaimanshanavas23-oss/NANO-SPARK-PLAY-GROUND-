type Bucket = {
  failures: number;
  windowStart: number;
  blockedUntil: number;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const BLOCK_MS = 15 * 60 * 1000;
const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.blockedUntil < now && now - bucket.windowStart > WINDOW_MS) {
      buckets.delete(key);
    }
  }
}

export function isRateLimited(key: string): {
  limited: boolean;
  retryAfter: number;
} {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket) return { limited: false, retryAfter: 0 };

  if (bucket.blockedUntil > now) {
    return {
      limited: true,
      retryAfter: Math.ceil((bucket.blockedUntil - now) / 1000),
    };
  }

  if (now - bucket.windowStart > WINDOW_MS) {
    buckets.delete(key);
    return { limited: false, retryAfter: 0 };
  }

  return { limited: false, retryAfter: 0 };
}

export function recordFailure(key: string) {
  const now = Date.now();
  prune(now);
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(key, { failures: 1, windowStart: now, blockedUntil: 0 });
    return;
  }

  bucket.failures += 1;
  if (bucket.failures >= MAX_FAILURES) {
    bucket.blockedUntil = now + BLOCK_MS;
  }
}

export function clearFailures(key: string) {
  buckets.delete(key);
}
