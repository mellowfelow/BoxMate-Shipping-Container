import { NextRequest, NextResponse } from 'next/server';
import {
  claimInitialAdminPasscode,
  isAdminConfigured,
  verifyAdminPasscodeValue,
} from '@/lib/adminAuth';

export async function GET() {
  const status = await isAdminConfigured();
  return NextResponse.json({
    configured: status.configured,
    source: status.source,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action === 'claim' ? 'claim' : 'verify';
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';

    if (action === 'claim') {
      const result = await claimInitialAdminPasscode(passcode);
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
      }
      return NextResponse.json({ ok: true, configured: true });
    }

    const status = await isAdminConfigured();
    if (!status.configured) {
      return NextResponse.json(
        { ok: false, setupRequired: true, error: 'Initial admin passcode setup required.' },
        { status: 401 }
      );
    }

    const valid = await verifyAdminPasscodeValue(passcode);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: 'Invalid admin passcode.' },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }
}
