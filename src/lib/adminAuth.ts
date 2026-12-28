import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { redis } from './redis';

const ADMIN_HASH_KEY = 'boxmate:admin_passcode_hash';

interface StoredPasscodeHash {
  salt: string;
  hash: string;
}

declare global {
  var __boxmateAdminPasscodeHash: StoredPasscodeHash | undefined;
}

function hashPasscode(passcode: string, saltHex?: string): StoredPasscodeHash {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function getClaimedPasscodeHash(): Promise<StoredPasscodeHash | null> {
  if (globalThis.__boxmateAdminPasscodeHash) {
    return globalThis.__boxmateAdminPasscodeHash;
  }
  if (redis) {
    try {
      const raw = await redis.get<string | StoredPasscodeHash>(ADMIN_HASH_KEY);
      if (raw) {
        const parsed: StoredPasscodeHash = typeof raw === 'string' ? JSON.parse(raw) : raw;
        globalThis.__boxmateAdminPasscodeHash = parsed;
        return parsed;
      }
    } catch (err) {
      console.error('[AdminAuth] Redis read error:', err);
    }
  }
  return null;
}

export async function isAdminConfigured(): Promise<{
  configured: boolean;
  source: 'env' | 'claimed' | 'unconfigured';
}> {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return { configured: true, source: 'env' };
  }
  const claimed = await getClaimedPasscodeHash();
  if (claimed) {
    return { configured: true, source: 'claimed' };
  }
  return { configured: false, source: 'unconfigured' };
}

export async function claimInitialAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const status = await isAdminConfigured();
  if (status.configured) {
    return { ok: false, error: 'Admin passcode is already configured.' };
  }
  if (!passcode || passcode.trim().length < 8) {
    return { ok: false, error: 'Passcode must be at least 8 characters.' };
  }

  const hashed = hashPasscode(passcode.trim());
  globalThis.__boxmateAdminPasscodeHash = hashed;
  if (redis) {
    try {
      await redis.set(ADMIN_HASH_KEY, JSON.stringify(hashed));
    } catch (err) {
      console.error('[AdminAuth] Redis write error:', err);
    }
  }
  return { ok: true };
}

export async function verifyAdminPasscodeValue(provided: string | null): Promise<boolean> {
  if (!provided || provided.trim().length === 0) return false;
  const candidate = provided.trim();

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    return safeCompareStrings(candidate, envPasscode);
  }

  const claimed = await getClaimedPasscodeHash();
  if (!claimed) return false;

  const candidateHash = hashPasscode(candidate, claimed.salt).hash;
  return safeCompareStrings(candidateHash, claimed.hash);
}

/**
 * Checks the X-Admin-Passcode request header against ADMIN_PASSCODE env var or first-run claimed scrypt hash.
 * Note: Returns a Promise<NextResponse | null> so route handlers can await it safely.
 */
export async function checkAdminPasscode(req: NextRequest): Promise<NextResponse | null> {
  const provided = req.headers.get('x-admin-passcode') || req.headers.get('X-Admin-Passcode');
  const status = await isAdminConfigured();

  if (!status.configured) {
    return NextResponse.json(
      {
        error: 'Admin portal requires initial passcode setup.',
        setupRequired: true,
      },
      { status: 401 }
    );
  }

  const valid = await verifyAdminPasscodeValue(provided);
  if (!valid) {
    return NextResponse.json(
      { error: 'Unauthorized: Invalid admin passcode.' },
      { status: 401 }
    );
  }

  return null;
}
