import { NextResponse } from 'next/server';
import { SITE, CONTACT } from '@/config/site';

export async function GET() {
  return NextResponse.json(
    {
      ucp: '1.0',
      protocol_version: '1.0',
      site: `https://${SITE.domain}`,
      services: [
        {
          id: 'product-catalog',
          type: 'catalog',
          url: `https://${SITE.domain}/shop/`,
          description: 'Full container sales catalog (ex. GST)',
        },
        {
          id: 'mcp-server',
          type: 'mcp',
          url: `https://${SITE.domain}/api/mcp`,
          description: 'MCP Streamable HTTP server for container search and draft quote creation',
        },
        {
          id: 'wholesale',
          type: 'b2b',
          url: `https://${SITE.domain}/wholesale/`,
          description: 'Commercial & bulk container hire/purchase desk',
        },
      ],
      contact: {
        phone: CONTACT.phone,
        whatsapp: `https://wa.me/${CONTACT.whatsapp}`,
        email: CONTACT.email,
      },
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
      },
    }
  );
}
