'use client';

import { X, Plus, Trash2 } from 'lucide-react';
import { ConditionChoice, Product } from '@/config/site';
import SmartImage from './SmartImage';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRemove: (id: string) => void;
  onAddToCart: (product: Product, condition?: ConditionChoice) => void;
}

function formatPriceRange(p: Product): string {
  if (p.conditionOptions.length > 1) {
    return p.conditionOptions
      .map((o) => `${o.shortLabel}: $${o.price.toLocaleString('en-AU')}`)
      .join(' / ');
  }
  return `$${p.price.toLocaleString('en-AU')} AUD`;
}

export default function CompareModal({
  isOpen,
  onClose,
  products,
  onRemove,
  onAddToCart,
}: CompareModalProps) {
  if (!isOpen) return null;

  const specRows: { label: string; getVal: (p: Product) => string }[] = [
    { label: 'Price (Inc. GST)', getVal: formatPriceRange },
    {
      label: 'Conditions Available',
      getVal: (p) => p.conditionOptions.map((o) => o.label).join(' · '),
    },
    { label: 'Size', getVal: (p) => p.size },
    { label: 'External Dimensions', getVal: (p) => p.specs.externalDims },
    { label: 'Internal Dimensions', getVal: (p) => p.specs.internalDims },
    { label: 'Floor / Volume', getVal: (p) => p.specs.cubicCapacity },
    { label: 'Tare Weight', getVal: (p) => p.specs.tareWeight },
    { label: 'Flooring', getVal: (p) => p.specs.floorType },
    { label: 'Construction', getVal: (p) => p.specs.material },
    { label: 'Lead Time', getVal: (p) => p.leadTime },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141C18]/70 backdrop-blur-xs p-4">
      <div className="bg-white border border-[#E4E0D6] w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-[#E4E0D6] px-6 py-4 flex items-center justify-between z-10">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Specification Comparison
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#141C18]">
              Compare Selected Containers
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#4A544F] hover:text-[#141C18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {products.length === 0 ? (
            <p className="text-center py-12 text-sm text-[#4A544F]">
              Select up to 3 containers using the Compare button on any product card.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr>
                    <th className="w-44 py-3 pr-4 border-b border-[#E4E0D6] text-xs font-semibold uppercase tracking-[0.14em] text-[#787F7A]">
                      Specification
                    </th>
                    {products.map((p) => (
                      <th key={p.id} className="py-3 px-4 border-b border-[#E4E0D6] align-top">
                        <div className="relative aspect-[4/3] w-full mb-3 bg-[#ECE9E1] overflow-hidden">
                          <SmartImage src={p.images[0]} alt={p.name} />
                        </div>
                        <div className="font-display text-lg font-semibold text-[#141C18] leading-snug">
                          {p.name}
                        </div>
                        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                          {p.conditionOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onAddToCart(p, opt.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1 bg-[#141C18] hover:bg-[#A67C52] text-white text-[10px] font-semibold uppercase tracking-[0.12em] py-2 px-2.5 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>
                                {p.conditionOptions.length > 1
                                  ? `Add ${opt.shortLabel}`
                                  : 'Add to Cart'}
                              </span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => onRemove(p.id)}
                            className="p-2 border border-[#E4E0D6] text-[#787F7A] hover:text-red-700 cursor-pointer"
                            aria-label={`Remove ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4] text-sm">
                  {specRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 pr-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#5E6762]">
                        {row.label}
                      </td>
                      {products.map((p) => (
                        <td
                          key={p.id}
                          className={`py-3 px-4 text-[#141C18] ${
                            row.label.includes('Price') ? 'font-mono font-semibold tabular-nums text-xs' : ''
                          }`}
                        >
                          {row.getVal(p)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
