import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getEnquiry, markEnquiryReplied } from '@/lib/enquiryStore';
import { sendMail } from '@/lib/mailer';
import { enquiryReplyEmail } from '@/utils/emailTemplates';
import { SITE } from '@/config/site';

export async function POST(req: NextRequest) {
  const authErr = await checkAdminPasscode(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const { enquiryId, replyMessage } = body;

    if (!enquiryId || !replyMessage) {
      return NextResponse.json({ error: 'Missing enquiryId or replyMessage' }, { status: 400 });
    }

    const enquiry = await getEnquiry(enquiryId);
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    const emailHtml = enquiryReplyEmail(enquiry, replyMessage);

    const sendRes = await sendMail({
      to: enquiry.email,
      subject: `Re: Container Inquiry #${enquiry.id} - ${SITE.name}`,
      html: emailHtml,
      text: `Response to Inquiry #${enquiry.id}:\n\n${replyMessage}`,
    });

    await markEnquiryReplied(enquiry.id, replyMessage);

    return NextResponse.json({
      success: true,
      emailSent: sendRes.sent,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
