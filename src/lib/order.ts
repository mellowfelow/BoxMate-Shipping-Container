import { REPLY, SITE } from '@/config/site';

export interface ParsedField {
  label: string;
  value: string;
}

export function parsePaymentDetail(text: string): ParsedField[] {
  if (!text || !text.trim()) return [];

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const fields: ParsedField[] = [];

  const knownLabelWords = [
    'bsb', 'bsb number', 'account', 'account number', 'account name',
    'bank', 'bank name', 'swift', 'bic', 'payid', 'payid type',
    'wallet', 'wallet address', 'btc address', 'usdt address', 'network',
    'reference', 'payment reference', 'order ref', 'iban', 'sort code',
    'paypal', 'stripe', 'link', 'invoice'
  ];

  let unlabelledCount = 0;

  for (const line of lines) {
    // Tier 1: Has colon
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx < line.length - 1) {
      const label = line.substring(0, colonIdx).trim();
      const value = line.substring(colonIdx + 1).trim();
      if (label && value) {
        fields.push({ label, value });
        continue;
      }
    }

    // Tier 2: No colon, but starts with known label word
    const lower = line.toLowerCase();
    let matchedWord: string | null = null;
    for (const kw of knownLabelWords) {
      if (lower.startsWith(kw + ' ')) {
        matchedWord = kw;
        break;
      }
    }

    if (matchedWord) {
      const label = line.substring(0, matchedWord.length).trim();
      const value = line.substring(matchedWord.length).trim();
      fields.push({ label, value });
      continue;
    }

    // Tier 3: Bare text line -> label as "Detail"
    unlabelledCount++;
    const label = unlabelledCount === 1 ? 'Detail' : `Detail ${unlabelledCount}`;
    fields.push({ label, value: line });
  }

  return fields;
}

export function money(amount: number): string {
  const { code, symbol, locale } = REPLY.currency;
  const numLoc = locale || 'en-AU';
  try {
    const formatted = new Intl.NumberFormat(numLoc, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `${symbol}${formatted} ${code}`;
  } catch {
    return `${symbol}${amount.toFixed(2)} ${code}`;
  }
}

export function findMethod(methodId: string) {
  return REPLY.paymentMethods.find((m) => m.id === methodId) || REPLY.paymentMethods[0];
}

export function paymentMethodParts(methodId: string, amountStr: string, ref: string) {
  const method = findMethod(methodId);
  const opening = (method.opening || '')
    .replace('{amount}', amountStr)
    .replace('{ref}', ref);
  const closing = (method.closing || '')
    .replace('{amount}', amountStr)
    .replace('{ref}', ref);

  return { label: method.label, opening, closing };
}

export function paymentTermsLines(ref: string): string[] {
  return [
    `This order is confirmed once payment clearance is received — it is not yet final.`,
    `Use your order reference number — ${ref} — as the bank payment reference.`,
    `Tax Invoice provided with container dispatch. GST (10%) applies to Australian orders.`,
    REPLY.dispatchLine,
  ];
}

export function paymentTermsHtml(ref: string): string {
  const lines = paymentTermsLines(ref);
  return lines.map((l) => `<li style="margin-bottom:6px; line-height:1.4;">${l}</li>`).join('');
}
