import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS, CATEGORIES, SHOP, SITE, CONTACT } from '@/config/site';
import { waOrderLink } from '@/lib/whatsapp';

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jsonrpc, id, method, params } = body;

    if (jsonrpc !== '2.0') {
      return NextResponse.json(
        { jsonrpc: '2.0', id: id || null, error: { code: -32600, message: 'Invalid Request' } },
        { status: 400 }
      );
    }

    if (method === 'initialize') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: {
            name: SITE.name,
            version: '2.0.0',
          },
        },
      });
    }

    if (method === 'tools/list') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          tools: [
            {
              name: 'search_products',
              description:
                'Search shipping containers, container homes, and container pools (prices in AUD Inc. 10% GST)',
              inputSchema: {
                type: 'object',
                properties: {
                  query: { type: 'string' },
                  category: { type: 'string' },
                  max_price: { type: 'number' },
                },
              },
            },
            {
              name: 'get_product',
              description: 'Get full container details, dimensions, and specifications by slug',
              inputSchema: {
                type: 'object',
                required: ['slug'],
                properties: { slug: { type: 'string' } },
              },
            },
            {
              name: 'list_categories',
              description: 'List all container categories including Container Homes & Pools',
              inputSchema: { type: 'object', properties: {} },
            },
            {
              name: 'get_policies',
              description: 'Get Brisbane QLD 4121 dispatch location, GST, and payment terms',
              inputSchema: { type: 'object', properties: {} },
            },
            {
              name: 'create_order_draft',
              description: 'Create a prefilled quote draft link for human review.',
              inputSchema: {
                type: 'object',
                properties: {
                  items: { type: 'array' },
                  notes: { type: 'string' },
                },
              },
            },
          ],
        },
      });
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};

      if (toolName === 'search_products') {
        let results = PRODUCTS;
        if (args.query) {
          const q = String(args.query).toLowerCase();
          results = results.filter(
            (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
          );
        }
        if (args.category) {
          results = results.filter((p) => p.category === args.category);
        }
        if (args.max_price) {
          results = results.filter((p) => p.price <= Number(args.max_price));
        }

        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  results.map((p) => ({
                    slug: p.slug,
                    name: p.name,
                    priceIncGst: p.price,
                    currency: SITE.currency,
                    condition: p.condition,
                    dimensions: p.specs.externalDims,
                    url: `https://${SITE.domain}/shop/${p.category}/${p.slug}/`,
                  }))
                ),
              },
            ],
          },
        });
      }

      if (toolName === 'get_product') {
        const prod = PRODUCTS.find((p) => p.slug === args.slug);
        if (!prod) {
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: { isError: true, content: [{ type: 'text', text: 'Product not found' }] },
          });
        }
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(prod) }] },
        });
      }

      if (toolName === 'list_categories') {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(CATEGORIES) }] },
        });
      }

      if (toolName === 'get_policies') {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  legalName: SITE.legalEntity,
                  abn: SITE.abn,
                  abrUrl: SITE.abrUrl,
                  currency: SITE.currency,
                  priceDisplay: 'Including Australian 10% GST',
                  paymentMethods: SHOP.paymentMethods,
                  deliveryVehicles: [
                    'Tilt-Tray Truck',
                    'Side-Loader Truck',
                    'Crane / Hiab Placement',
                    'Brisbane Depot Pickup',
                  ],
                  mainDepot: CONTACT.location,
                  hotline: CONTACT.phone,
                }),
              },
            ],
          },
        });
      }

      if (toolName === 'create_order_draft') {
        const items = Array.isArray(args.items) ? args.items : [];
        const totalIncGst = items.reduce(
          (acc: number, i: any) => acc + (Number(i.price) || 0) * (Number(i.quantity) || 1),
          0
        );
        const gstAmount = Math.round(totalIncGst / 11);
        const subtotalExGst = totalIncGst - gstAmount;
        const orderRef = `BM-DRAFT-${Math.floor(1000 + Math.random() * 9000)}`;

        const waUrl = waOrderLink({
          orderRef,
          customerName: 'Agent Customer',
          items: items.map((i: any) => ({
            name: String(i.name || 'Container'),
            quantity: Number(i.quantity) || 1,
            price: Number(i.price) || 0,
          })),
          totalIncGst,
          deliveryAddress: 'Pending Australian Postcode & Address',
          paymentMethod: 'Australian Bank Transfer (EFT)',
        });

        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  status: 'draft_created',
                  summary: { subtotalExGst, gstAmount, totalIncGst, currency: 'AUD' },
                  whatsappDraftUrl: waUrl,
                  note: 'Quote draft created. Human user must complete postcode and address.',
                }),
              },
            ],
          },
        });
      }

      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: 'Method / Tool not found' },
      });
    }

    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: 'Unsupported MCP method' },
    });
  } catch (err: any) {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32603, message: err?.message || 'Internal error' } },
      { status: 500 }
    );
  }
}
