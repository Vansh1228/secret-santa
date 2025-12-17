import { Redis } from '@upstash/redis';
import { NextResponse } from 'next/server';

// Initialize Redis
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function POST(request: Request) {
  const body = await request.json();
  // Sanitize input: Upper case and trim spaces
  const code = (body.code || '').toUpperCase().trim();

  if (!code) {
    return NextResponse.json({ success: false, error: "Please enter a code!" }, { status: 400 });
  }

  // 1. Check if the Code exists in our database
  // We type cast the result to 'any' or an interface for safety
  const santaData = await redis.get(`santa:${code}`) as { assigned: string } | null;

  if (!santaData) {
    return NextResponse.json({ success: false, error: "Invalid Code! Are you on the Naughty List?" }, { status: 400 });
  }

  // 2. Check if Code is in the "Used List" (Blocklist)
  // sismember returns 1 (true) or 0 (false)
  const isUsed = await redis.sismember('opened_gifts_list', code);

  if (isUsed) {
    return NextResponse.json({ success: false, error: "This gift has already been unwrapped!" }, { status: 403 });
  }

  // 3. Mark as Used (Add to the Set)
  await redis.sadd('opened_gifts_list', code);

  // 4. Return the Secret Name
  return NextResponse.json({ success: true, secret: santaData.assigned });
}