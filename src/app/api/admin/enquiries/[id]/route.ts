import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getEnquiry, deleteEnquiry } from '@/lib/enquiryStore';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  const resolvedParams = await params;
  const enquiry = await getEnquiry(resolvedParams.id);
  if (!enquiry) {
    return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
  }

  return NextResponse.json({ enquiry });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  const resolvedParams = await params;
  const deleted = await deleteEnquiry(resolvedParams.id);
  return NextResponse.json({ success: deleted });
}
