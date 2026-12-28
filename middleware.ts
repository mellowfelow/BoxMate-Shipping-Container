import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: '/:path*',
};

export function middleware(request: NextRequest) {
  const url = new URL(request.url);
  const accept = request.headers.get('accept') || '';

  // Check Q-value preferred markdown vs HTML
  if (prefersMarkdownOverHtml(accept) && eligiblePath(url.pathname)) {
    // If agent asks explicitly for markdown on public pages, return plain text summary
    const mdResponseText = `# ${url.pathname.toUpperCase()} Summary - Box Mate Shipping Containers\n\nOfficial Australian Shipping Container Supplier (ABN 41 635 891 735).\nBrowse full catalog at https://boxmatecontainers.com.au/shop/\nAPI Endpoints available at https://boxmatecontainers.com.au/api/products\n`;
    return new NextResponse(mdResponseText, {
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }

  return NextResponse.next();
}

function eligiblePath(pathname: string): boolean {
  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/') || pathname.includes('.')) {
    return false;
  }
  return true;
}

function prefersMarkdownOverHtml(accept: string): boolean {
  let mdQ = -1;
  let htmlQ = -1;

  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().split(';').map((s) => s.trim());
    let q = 1;
    for (const p of params) {
      const m = /^q=([\d.]+)$/.exec(p);
      if (m) q = parseFloat(m[1]);
    }
    if (type === 'text/markdown') mdQ = Math.max(mdQ, q);
    if (type === 'text/html') htmlQ = Math.max(htmlQ, q);
  }

  return mdQ > -1 && mdQ > htmlQ;
}
