import { SITE, CONTACT, Product } from '@/config/site';

export default function JsonLd({ data }: { data: Record<string, any> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function getOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE.name,
    legalName: SITE.legalEntity,
    url: `https://${SITE.domain}/`,
    taxID: SITE.abn,
    description: SITE.description,
    keywords:
      'shipping containers for sale, shipping containers for sale Australia, high cube shipping containers, used shipping containers, container homes, container pools',
    telephone: CONTACT.phone,
    email: CONTACT.email,
    priceRange: '$$-$$$$',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Brisbane',
      addressRegion: 'QLD',
      postalCode: CONTACT.postcode,
      addressCountry: 'AU',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Australia',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `https://${SITE.domain}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function getFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function getProductJsonLd(product: Product) {
  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 30);
  const validDateStr = validUntil.toISOString().split('T')[0];

  const prices = product.conditionOptions.map((o) => o.price);
  const lowPrice = Math.min(...prices);
  const highPrice = Math.max(...prices);
  const hasMultipleConditions = product.conditionOptions.length > 1;

  const offers = hasMultipleConditions
    ? {
        '@type': 'AggregateOffer',
        url: `https://${SITE.domain}/shop/${product.category}/${product.slug}/`,
        priceCurrency: 'AUD',
        lowPrice,
        highPrice,
        offerCount: product.conditionOptions.length,
        availability: 'https://schema.org/InStock',
        offers: product.conditionOptions.map((opt) => ({
          '@type': 'Offer',
          name: `${product.name} — ${opt.label}`,
          url: `https://${SITE.domain}/shop/${product.category}/${product.slug}/`,
          priceCurrency: 'AUD',
          price: opt.price,
          priceValidUntil: validDateStr,
          itemCondition:
            opt.id === 'used'
              ? 'https://schema.org/UsedCondition'
              : 'https://schema.org/NewCondition',
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: SITE.legalEntity,
            taxID: SITE.abn,
          },
        })),
      }
    : {
        '@type': 'Offer',
        url: `https://${SITE.domain}/shop/${product.category}/${product.slug}/`,
        priceCurrency: 'AUD',
        price: product.price,
        priceValidUntil: validDateStr,
        itemCondition: product.condition.toLowerCase().includes('used')
          ? 'https://schema.org/UsedCondition'
          : 'https://schema.org/NewCondition',
        availability: 'https://schema.org/InStock',
        seller: {
          '@type': 'Organization',
          name: SITE.legalEntity,
          taxID: SITE.abn,
        },
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'AU',
          },
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: product.lengthFt === 40 ? 550 : 385,
            currency: 'AUD',
          },
        },
      };

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    mpn: product.id,
    image: product.images.map((img) =>
      img.startsWith('http') ? img : `https://${SITE.domain}${img}`
    ),
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: SITE.name,
    },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'External Dimensions', value: product.specs.externalDims },
      { '@type': 'PropertyValue', name: 'Internal Dimensions', value: product.specs.internalDims },
      { '@type': 'PropertyValue', name: 'Tare Weight', value: product.specs.tareWeight },
      { '@type': 'PropertyValue', name: 'Capacity', value: product.specs.cubicCapacity },
      { '@type': 'PropertyValue', name: 'Material', value: product.specs.material },
      {
        '@type': 'PropertyValue',
        name: 'Conditions Available',
        value: product.conditionOptions.map((o) => o.label).join(', '),
      },
    ],
    offers,
  };
}

export function getBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
