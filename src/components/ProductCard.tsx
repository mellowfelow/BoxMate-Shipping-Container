'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Plus, Scale } from 'lucide-react';
import { ConditionChoice, Product, getProductConditionOption } from '@/config/site';
import SmartImage from './SmartImage';
import { useCart } from './CartContext';

interface ProductCardProps {
  product: Product;
  showCompare?: boolean;
}

export default function ProductCard({ product, showCompare = true }: ProductCardProps) {
  const { items, addToCart, openCart, compareList, toggleCompare } = useCart();
  const [selectedCondition, setSelectedCondition] = useState<ConditionChoice>(
    product.defaultCondition
  );
  const [justAdded, setJustAdded] = useState(false);

  const activeOption = getProductConditionOption(product, selectedCondition);
  const hasMultipleConditions = product.conditionOptions.length > 1;

  const matchingCartItem = items.find(
    (i) => i.product.id === product.id && i.condition === activeOption.id
  );
  const totalProductInCart = items
    .filter((i) => i.product.id === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const isComparing = compareList.some((p) => p.id === product.id);

  const handleAdd = () => {
    addToCart(product, 1, false, activeOption.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group bg-white border border-[#E4E0D6] flex flex-col justify-between transition-colors duration-300 hover:border-[#141C18]/40">
      <div>
        {/* Crisp 4:3 Architectural Photograph */}
        <Link
          href={`/shop/${product.category}/${product.slug}/`}
          className="block relative aspect-[4/3] w-full overflow-hidden bg-[#ECE9E1]"
        >
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {product.badge && (
            <span className="absolute top-3.5 left-3.5 bg-[#141C18]/90 text-[#F7F6F2] text-[10px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1">
              {product.badge}
            </span>
          )}
          {product.isHighCube && (
            <span className="absolute bottom-3 left-3.5 bg-[#F7F6F2]/95 text-[#141C18] border border-[#D8D3C6] text-[10px] font-mono font-semibold uppercase tracking-[0.14em] px-2 py-0.5">
              High Cube · 2.90m
            </span>
          )}
        </Link>

        {/* Unboxed Luxury Editorial Content */}
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[#787F7A] mb-2">
            <span className="truncate">{activeOption.label}</span>
            <span className="font-mono text-[11px] text-[#A67C52] shrink-0">{product.sku}</span>
          </div>

          <Link href={`/shop/${product.category}/${product.slug}/`} className="block">
            <h3 className="font-display text-2xl font-semibold text-[#141C18] leading-snug group-hover:text-[#A67C52] transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-2.5 text-sm text-[#4A544F] leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>

          {/* Compact Technical Spec Line */}
          <div className="mt-4 pt-3.5 border-t border-[#EFECE4] flex items-center justify-between text-xs text-[#5E6762]">
            <span>{product.size}</span>
            <span className="font-mono tabular-nums">{product.specs.cubicCapacity}</span>
          </div>
        </div>
      </div>

      {/* Condition Selector, Dynamic Pricing & Mandatory 2-Button Footer */}
      <div className="px-6 pb-6 pt-2">
        {hasMultipleConditions && (
          <div className="mb-4">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#787F7A] mb-1.5">
              Select Condition
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {product.conditionOptions.map((opt) => {
                const isSelected = opt.id === activeOption.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedCondition(opt.id)}
                    className={`px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#141C18] bg-[#141C18] text-[#F7F6F2]'
                        : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#4A544F] hover:border-[#141C18]/50'
                    }`}
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em]">
                      {opt.shortLabel}
                    </div>
                    <div
                      className={`font-mono text-xs tabular-nums mt-0.5 ${
                        isSelected ? 'text-[#D7B184]' : 'text-[#141C18] font-medium'
                      }`}
                    >
                      ${opt.price.toLocaleString('en-AU')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-baseline justify-between mb-4">
          <div>
            <span className="font-mono text-2xl font-semibold text-[#141C18] tabular-nums tracking-tight">
              ${activeOption.price.toLocaleString('en-AU')}
            </span>
            <span className="ml-1.5 text-[11px] uppercase tracking-[0.12em] text-[#787F7A]">
              AUD Inc. GST
            </span>
          </div>

          {showCompare && (
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              title="Compare specifications"
              className={`inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                isComparing
                  ? 'text-[#A67C52]'
                  : 'text-[#787F7A] hover:text-[#141C18]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{isComparing ? 'Compared' : 'Compare'}</span>
            </button>
          )}
        </div>

        {/* 2 Prominent Buttons: View Specs + Add to Cart / Request Quote */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href={`/shop/${product.category}/${product.slug}/`}
            className="inline-flex items-center justify-center gap-1.5 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-[#F7F6F2] text-xs font-semibold uppercase tracking-[0.12em] py-3 px-3 transition-colors"
          >
            <span>View Specs</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] py-3 px-3 transition-colors cursor-pointer ${
              justAdded
                ? 'bg-[#2E593F] text-white'
                : 'bg-[#141C18] text-[#F7F6F2] hover:bg-[#A67C52]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {matchingCartItem
                    ? `Add (${matchingCartItem.quantity})`
                    : 'Add to Cart'}
                </span>
              </>
            )}
          </button>
        </div>

        {totalProductInCart > 0 && (
          <button
            type="button"
            onClick={openCart}
            className="mt-2.5 w-full text-center text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A67C52] hover:text-[#141C18] transition-colors cursor-pointer py-1"
          >
            Open Quote Cart ({totalProductInCart} in Cart) &rarr;
          </button>
        )}
      </div>
    </article>
  );
}
