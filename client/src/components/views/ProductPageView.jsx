import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/utils';
import { ProductCard } from '../common/ProductCard/ProductCard';
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Zap,
  Sparkles,
  Award,
  Leaf,
  Clock,
  HeartPulse,
  Share2,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Stethoscope,
  Info,
  Calendar,
  Loader2
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import CustomerReviewsSection from '../reviews/CustomerReviewsSection';
import { useProductRating } from '../../hooks/useProductRating';
import { sanitizeProductForPdpDisplay, getNeutralConcernLabel } from '../../utils/pdpDisplaySanitizer';
import { APlusContentRenderer } from '../aplus/APlusContentRenderer';

export function ProductPageView({
  product: rawProduct,
  allProducts = [],
  onBack,
  onSelectProduct,
  onCheckout,
  onSelectConcern
}) {
  const product = sanitizeProductForPdpDisplay(rawProduct);
  const { addToCart, openCart } = useCart();
  const [selectedPackIndex, setSelectedPackIndex] = useState(0);
  const [pincode, setPincode] = useState('');
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [activeFaq, setActiveFaq] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // overview, ingredients, howToUse, labResults

  const galleryImages = (Array.isArray(product?.images) && product.images.length > 0)
    ? product.images.map(img => typeof img === 'string' ? img : (img?.url || '')).filter(Boolean)
    : [product?.featuredImage || product?.image || 'https://fibaxpharma.com/wp-content/uploads/2025/11/fp-enzyme.png'];

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const reviewSummary = useProductRating(product);
  const [aplusData, setAplusData] = useState(null);
  const [aplusLoadedForId, setAplusLoadedForId] = useState(null);

  // Scroll to top when product changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedPackIndex(0);
    setSelectedImageIndex(0);
    setQuantity(1);
  }, [product?.id]);

  // Fetch published A+ Content modules for the active product
  useEffect(() => {
    const pid = rawProduct?.id ? String(rawProduct.id) : '';
    if (!pid) return;
    let cancelled = false;
    setAplusData(null);

    apiRequest(`/api/aplus/product/${encodeURIComponent(pid)}`)
      .then((res) => {
        if (cancelled) return;
        setAplusData(res?.success && res?.data ? res.data : null);
        setAplusLoadedForId(pid);
      })
      .catch(() => {
        if (cancelled) return;
        setAplusData(null);
        setAplusLoadedForId(pid);
      });

    return () => {
      cancelled = true;
    };
  }, [rawProduct?.id]);

  if (!product) return null;

  const activeMainImage = galleryImages[selectedImageIndex] || galleryImages[0] || product?.featuredImage || product?.image;

  const isOutOfStock = product.inStock === false || product.stockQuantity === undefined || product.stockQuantity === null || Number(product.stockQuantity) <= 0;

  // Configurable Treatment Course / Value Pack configuration
  const tcConfig = product?.treatmentCourseConfig;
  const isTcEnabled = !!(
    tcConfig &&
    tcConfig.enabled &&
    Array.isArray(tcConfig.packs) &&
    tcConfig.packs.length > 0
  );

  const activePacks = isTcEnabled ? tcConfig.packs : [];
  const currentPack = isTcEnabled ? (activePacks[selectedPackIndex] || activePacks[0]) : null;

  const currentPrice = isTcEnabled && currentPack ? Number(currentPack.price) : Number(product.salePrice || 0);
  const currentQuantityInPack = isTcEnabled && currentPack ? (Number(currentPack.quantity) || 1) : 1;
  const unitPrice = isTcEnabled && currentPack ? Math.round(currentPrice / currentQuantityInPack) : Number(product.salePrice || 0);

  const baseMrpUnit = Number(product.mrp) || Math.round((Number(product.salePrice) || 0) * 1.25);
  const regularMrpForPack = baseMrpUnit * currentQuantityInPack;
  const totalSavings = Math.max(0, regularMrpForPack - currentPrice);

  // Handle Add To Cart
  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (isTcEnabled && currentPack) {
      addToCart(
        {
          ...product,
          salePrice: Number(currentPack.price),
          mrp: regularMrpForPack,
          selectedPackName: currentPack.name,
          selectedPackQty: currentQuantityInPack,
          selectedPackPrice: Number(currentPack.price),
          selectedPackDuration: currentPack.duration || ''
        },
        quantity
      );
    } else {
      addToCart(
        {
          ...product,
          salePrice: Number(product.salePrice),
          mrp: Number(product.mrp || baseMrpUnit)
        },
        quantity
      );
    }
  };

  // Handle Instant Buy Now
  const handleBuyNow = () => {
    if (isOutOfStock) return;
    handleAddToCart();
    if (onCheckout) onCheckout();
  };

  // Handle Pincode Check
  const handleCheckPincode = async (e) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (cleanPin.length !== 6 || !/^\d+$/.test(cleanPin)) {
      setPincodeStatus({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.'
      });
      return;
    }

    setCheckingPincode(true);
    setPincodeStatus(null);
    try {
      const res = await apiRequest('/shipping/check-serviceability', {
        method: 'POST',
        body: JSON.stringify({ pincode: cleanPin })
      });
      const data = res?.data || res;
      if (res?.success && data?.serviceable) {
        const livePrefix = data.liveVerified ? 'Delhivery Live Verified' : 'Express Delivery';
        const locationName = data.city || data.circle || 'your location';
        const codText = data.codAvailable ? 'COD Available' : 'Prepaid Only';
        setPincodeStatus({
          valid: true,
          circle: data.circle,
          courier: data.courier,
          etd: data.estimatedDays,
          message: `${livePrefix}: Delivery in ${data.estimatedDays || '2-4'} days to ${locationName} via Delhivery Express. ${codText}!`
        });
      } else {
        setPincodeStatus({
          valid: false,
          message: data?.error || 'PIN code is currently unserviceable for courier dispatch.'
        });
      }
    } catch {
      setPincodeStatus({
        valid: true,
        message: 'Delivery in 2-4 business days via Delhivery Express. COD Available!'
      });
    } finally {
      setCheckingPincode(false);
    }
  };

  // Handle Share Link
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Related products from same concern
  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && p.concernId === product.concernId)
    .slice(0, 4);

  const activePid = product?.id ? String(product.id) : '';
  const isAplusLoading = Boolean(activePid && aplusLoadedForId !== activePid);
  const hasPublishedAplus = Boolean(
    !isAplusLoading &&
    aplusData &&
    aplusData.enabled === true &&
    aplusData.status === 'published' &&
    Array.isArray(aplusData.modules) &&
    aplusData.modules.length > 0
  );
  const hideLegacyForAplus = hasPublishedAplus || isAplusLoading;
  const hasExplicitInfoModule = hasPublishedAplus && aplusData.modules.some((m) => m.type === 'product_information' && m.enabled !== false && m.status !== 'draft');
  const safetyFallbackInfoModule = hasPublishedAplus && !hasExplicitInfoModule ? [{
    id: 'fallback_important_info',
    type: 'product_information',
    order: 999,
    enabled: true,
    status: 'published',
    badge: 'Important Information',
    heading: 'Important Information',
    subheading: 'Factual formulation and label directions',
    description: 'Refer to the printed product carton and label before use.',
    infoRows: [
      { label: 'Pack Format', value: [product.dosageForm, product.volumeWeight].filter(Boolean).join(' • ') || 'Sealed Retail Pack' },
      { label: 'Key Ingredients', value: product.ingredients || 'See product packaging for full composition.' },
      { label: 'Directions for Use', value: product.dosage || 'Follow the directions printed on the product packaging.' }
    ]
  }] : [];

  // Active PDP Section Detectors (product-specific, zero cross-product leakage)
  const hasIntro = !hideLegacyForAplus && Boolean(
    product?.productIntroduction &&
    product.productIntroduction.enabled !== false &&
    (product.productIntroduction.heading || product.productIntroduction.description || (Array.isArray(product.productIntroduction.features) && product.productIntroduction.features.length > 0))
  );

  const hasBotanical = !hideLegacyForAplus && Boolean(
    product?.botanicalIngredients &&
    product.botanicalIngredients.enabled !== false &&
    Array.isArray(product.botanicalIngredients.herbs) &&
    product.botanicalIngredients.herbs.length > 0
  );

  const hasUsage = !hideLegacyForAplus && Boolean(
    product?.usageInstructions &&
    product.usageInstructions.enabled !== false &&
    (
      (Array.isArray(product.usageInstructions.steps) && product.usageInstructions.steps.length > 0) ||
      (product.usageInstructions.description && product.usageInstructions.description.trim() !== '')
    )
  );

  const hasComparison = !hideLegacyForAplus && Boolean(
    product?.comparisonTable &&
    product.comparisonTable.enabled !== false &&
    Array.isArray(product.comparisonTable.rows) &&
    product.comparisonTable.rows.length > 0
  );

  const hasFaqs = Boolean(
    product?.faqsConfig &&
    product.faqsConfig.enabled !== false &&
    Array.isArray(product.faqsConfig.items) &&
    product.faqsConfig.items.length > 0
  );

  return (
    <div className="min-h-screen bg-sand-warm/30 text-charcoal pb-24 font-sans">
      {/* 1. Breadcrumb & Back Navigation */}
      <div className="bg-white border-b border-sand-border sticky top-16 z-20 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-charcoal-muted overflow-hidden">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1 font-bold text-forest hover:text-brand transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
            <span>/</span>
            <button
              onClick={() => onSelectConcern && onSelectConcern(product.concernId)}
              className="hover:text-forest transition-colors truncate hidden sm:inline"
            >
              {product.concernId ? getNeutralConcernLabel(product.concernId) : 'HERBAL WELLNESS'}
            </button>
            <span className="hidden sm:inline">/</span>
            <span className="font-semibold text-charcoal truncate">{product.title}</span>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand text-charcoal text-xs font-semibold hover:bg-sand-border transition-colors flex-shrink-0"
          >
            <Share2 className="h-3 w-3" />
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        {/* 2. Main Hero Buy Box Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 bg-white rounded-3xl p-4 sm:p-6 lg:p-8 border border-sand-border shadow-card mb-8 sm:mb-12 overflow-hidden">
          {/* Left Column: Product Gallery */}
          <div className="lg:col-span-5 space-y-4 min-w-0 w-full overflow-hidden">
            <div className="flex flex-col-reverse sm:flex-row gap-3 min-w-0 w-full">
              {/* Thumbnails list (vertical on sm+, horizontal scroll on mobile) */}
              {galleryImages.length > 1 && (
                <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[420px] w-full sm:w-auto py-1 sm:py-0 scrollbar-thin">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 p-1 bg-white overflow-hidden flex items-center justify-center transition-all flex-shrink-0 ${
                        selectedImageIndex === idx
                          ? 'border-forest ring-2 ring-forest/20 shadow-xs'
                          : 'border-sand-border opacity-70 hover:opacity-100 hover:border-forest/50'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} - view ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Active Image Box */}
              <div className="relative aspect-square flex-1 min-w-0 w-full rounded-2xl bg-sand/40 border border-sand-border p-4 sm:p-6 flex items-center justify-center overflow-hidden group">
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                  {isOutOfStock && (
                    <span className="bg-charcoal text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                      <span>OUT OF STOCK</span>
                    </span>
                  )}
                  {product.isBestseller && (!isOutOfStock) && (
                    <span className="bg-brand text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      <span>BESTSELLER</span>
                    </span>
                  )}
                  {product.discountPercent > 0 && (
                    <span className="bg-forest text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                      SAVE {product.discountPercent}%
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3 z-10">
                  <span className="bg-white/90 backdrop-blur-xs border border-sand-border text-forest text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-2xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-forest" />
                    <span>HERBAL FORMULATION</span>
                  </span>
                </div>

                <img
                  src={activeMainImage}
                  alt={product.title}
                  className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>

            {/* Thumbnail Carousel / Trust Features */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-sand/50 border border-sand-border text-center">
                <Leaf className="h-5 w-5 text-forest mx-auto mb-1" />
                <div className="text-[11px] font-bold text-forest-deep">Botanical Herbs</div>
                <div className="text-[9px] text-charcoal-muted">Traditional Formula</div>
              </div>
              <div className="p-3 rounded-xl bg-sand/50 border border-sand-border text-center">
                <Award className="h-5 w-5 text-gold mx-auto mb-1" />
                <div className="text-[11px] font-bold text-forest-deep">Sealed Pack</div>
                <div className="text-[9px] text-charcoal-muted">Batch Traceable</div>
              </div>
              <div className="p-3 rounded-xl bg-sand/50 border border-sand-border text-center">
                <RotateCcw className="h-5 w-5 text-brand mx-auto mb-1" />
                <div className="text-[11px] font-bold text-forest-deep">Pan-India Dispatch</div>
                <div className="text-[9px] text-charcoal-muted">COD &amp; Online Pay</div>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Ratings, Pricing, Multi-Packs & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 min-w-0 w-full">
            <div className="space-y-3">
              {/* Category & Format Pill */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-forest uppercase tracking-wider bg-forest/10 px-2.5 py-0.5 rounded-full">
                  {[product.dosageForm, product.volumeWeight].filter(Boolean).join(' • ')}
                </span>
                {isOutOfStock && (
                  <span className="text-xs font-extrabold text-white bg-charcoal px-3 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                    OUT OF STOCK
                  </span>
                )}
                <span className="text-xs text-charcoal-muted font-mono font-semibold ml-auto">
                  SKU: {product.sku || `FBX-${product.id}`}
                </span>
              </div>

              {/* Title */}
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep leading-tight">
                {product.title}
              </h1>
              {product.ingredients && !/standardized herbal extracts,\s*purified botanical decoctions/i.test(product.ingredients) && (
                <p className="text-xs text-charcoal-muted leading-relaxed bg-sand/40 border border-sand-border/70 rounded-xl px-3 py-2">
                  <span className="font-bold text-forest-deep">Key Ingredients:</span> {product.ingredients}
                </p>
              )}

              {/* Star Ratings & Verified Badge */}
              <div className="flex items-center gap-3 pt-1">
                <a href="#reviews" className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-colors">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          reviewSummary.count > 0 && star <= Math.round(reviewSummary.average)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-gray-100 text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-1">
                    {reviewSummary.count > 0 ? (Number(reviewSummary.average) || 0).toFixed(1) : '0.0'}
                  </span>
                </a>
                <a href="#reviews" className="text-xs text-charcoal-muted font-medium hover:text-emerald-800 transition-colors">
                  ({reviewSummary.count} verified customer review{reviewSummary.count !== 1 ? 's' : ''})
                </a>
                <span className="text-xs font-semibold text-forest flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Verified Purchase</span>
                </span>
              </div>

              {/* Price Banner */}
              <div className="pt-2 pb-3 border-y border-sand-border/80 flex flex-wrap items-baseline gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-forest">
                    {formatPrice(currentPrice)}
                  </span>
                  {regularMrpForPack > currentPrice && (
                    <span className="text-base text-charcoal-muted line-through">
                      {formatPrice(regularMrpForPack)}
                    </span>
                  )}
                </div>

                {totalSavings > 0 && regularMrpForPack > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-800 text-xs font-bold">
                    SAVE {formatPrice(totalSavings)} ({Math.round((totalSavings / regularMrpForPack) * 100)}% OFF)
                  </span>
                )}

                <span className="text-xs text-charcoal-muted ml-auto">
                  Inclusive of all taxes
                </span>
              </div>

              {/* Configurable Treatment Course / Value Pack Selector */}
              {isTcEnabled && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-forest flex-wrap gap-1">
                    <span className="uppercase tracking-wider">{tcConfig.heading || 'SELECT PACK OPTION:'}</span>
                    {tcConfig.recommendationText && tcConfig.recommendationText.trim() !== '' && (
                      <span className="text-brand font-semibold">{tcConfig.recommendationText.trim()}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activePacks.map((pack, idx) => {
                      const isSelected = idx === selectedPackIndex;
                      const pQty = Number(pack.quantity) || 1;
                      const pPrice = Number(pack.price) || 0;
                      const pUnitPrice = Math.round(pPrice / pQty);
                      const promoLabel = pack.promotionalLabel || (pack.discountPercent ? `${pack.discountPercent}% OFF` : '');

                      return (
                        <button
                          key={pack.id || idx}
                          type="button"
                          onClick={() => setSelectedPackIndex(idx)}
                          className={`p-3.5 rounded-2xl text-left border-2 transition-all relative ${
                            isSelected
                              ? 'border-brand bg-brand-soft/30 shadow-md shadow-brand/10'
                              : 'border-sand-border bg-white hover:border-brand/40'
                          }`}
                        >
                          {promoLabel ? (
                            <span
                              className={`absolute -top-2.5 right-3 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                isSelected ? 'bg-brand text-white' : 'bg-sand-border text-charcoal'
                              }`}
                            >
                              {promoLabel}
                            </span>
                          ) : null}
                          <div className="text-xs font-bold text-forest-deep">{pack.name}</div>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="font-extrabold text-base text-forest">
                              {formatPrice(pPrice)}
                            </span>
                            {pack.discountPercent ? (
                              <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.2 rounded">
                                {pack.discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[10px] text-charcoal-muted mt-1 flex items-center justify-between">
                            <span>{formatPrice(pUnitPrice)} / unit</span>
                            {pack.duration ? <span className="font-medium text-forest/80">{pack.duration}</span> : null}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Selector + Action CTAs */}
              <div className="space-y-3 pt-3">
                {isOutOfStock ? (
                  <div className="pt-1">
                    <button
                      disabled
                      className="w-full py-4 px-6 rounded-2xl bg-sand text-charcoal-muted text-sm font-extrabold tracking-wide uppercase cursor-not-allowed flex items-center justify-center gap-2 border border-sand-border shadow-xs"
                    >
                      <AlertCircle className="h-5 w-5 text-charcoal-subtle" />
                      <span>Out of Stock</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      {/* Qty Stepper */}
                      <div className="flex items-center border border-sand-border rounded-xl bg-sand/50 p-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-charcoal hover:text-brand shadow-xs touch-manipulation active:scale-95 transition-transform"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold text-sm text-charcoal">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(quantity + 1)}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-charcoal hover:text-brand shadow-xs touch-manipulation active:scale-95 transition-transform"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      {/* Primary Add To Cart Button */}
                      <button
                        onClick={handleAddToCart}
                        className="flex-1 min-w-0 py-3 sm:py-3.5 px-3 sm:px-6 rounded-xl sm:rounded-2xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold tracking-wide uppercase transition-all shadow-md hover:shadow-orange-glow flex items-center justify-center gap-1.5 sm:gap-2 transform active:scale-98 touch-manipulation"
                      >
                        <ShoppingBag className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">Add To Cart • {formatPrice(currentPrice * quantity)}</span>
                      </button>
                    </div>

                    {/* Buy Now Instant CTA */}
                    <button
                      onClick={handleBuyNow}
                      className="py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-forest hover:bg-forest-light text-white text-xs sm:text-sm font-bold tracking-wide uppercase transition-all shadow-md flex items-center justify-center gap-1.5 sm:gap-2 transform active:scale-98 touch-manipulation flex-shrink-0"
                    >
                      <Zap className="h-4 w-4 text-gold flex-shrink-0" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                )}

                {/* Delhivery Express Pincode Estimator */}
                <div className="p-3.5 rounded-2xl bg-sand/40 border border-sand-border space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-semibold text-charcoal">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Truck className="h-4 w-4 text-forest flex-shrink-0" />
                      <span className="truncate">Check Express Delivery & COD</span>
                    </span>
                    <span className="text-[11px] text-forest font-bold flex-shrink-0">Fastest Dispatch</span>
                  </div>

                  <form onSubmit={handleCheckPincode} className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="Enter 6-digit PIN code..."
                      className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-sand-border focus:ring-2 focus:ring-forest focus:outline-none text-xs bg-white"
                    />
                    <button
                      type="submit"
                      disabled={checkingPincode}
                      className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold transition-colors disabled:opacity-60 flex items-center gap-1.5 flex-shrink-0 touch-manipulation"
                    >
                      {checkingPincode ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Checking...</span>
                        </>
                      ) : (
                        <span>Check</span>
                      )}
                    </button>
                  </form>

                  {pincodeStatus && (
                    <div
                      className={`text-xs p-2 rounded-lg flex items-center gap-1.5 ${
                        pincodeStatus.valid ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                      }`}
                    >
                      {pincodeStatus.valid ? <Check className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                      <span>{pincodeStatus.message}</span>
                    </div>
                  )}
                </div>

                {/* Trust Badges Bar */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-2 text-[10px] sm:text-[11px] text-charcoal-muted text-center border-t border-sand-border">
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-forest" />
                    <span>Free Shipping ₹499+</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-forest" />
                    <span>Cash on Delivery</span>
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-forest" />
                    <span>Delhivery Express</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. A+ CONTENT SECTION (Published Amazon-Style CMS Modules or Safe Fallback Layout) */}
        <div className="space-y-12">
          {hasPublishedAplus && (
            <APlusContentRenderer
              modules={[...aplusData.modules, ...safetyFallbackInfoModule]}
              product={product}
            />
          )}

          {/* A+ Section 1: The Ayurvedic Formulation Story (Fallback when no published A+ modules) */}
          {hasIntro && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card overflow-hidden">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-forest/10 text-forest text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                <span>{product.productIntroduction?.badge || 'Botanical Formulation'}</span>
              </span>
              <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-forest-deep leading-tight">
                {product.productIntroduction?.heading || `About ${product.title}`}
              </h2>
              {product.productIntroduction?.description ? (
                <p className="text-sm text-charcoal leading-relaxed whitespace-pre-line">
                  {product.productIntroduction.description}
                </p>
              ) : null}
            </div>

            {/* Visual Feature Cards */}
            {Array.isArray(product.productIntroduction?.features) && product.productIntroduction.features.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
                {product.productIntroduction.features.map((feat, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-sand/40 border border-sand-border text-center space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-forest text-white flex items-center justify-center mx-auto shadow-sm">
                      {feat.icon === 'heart' ? <HeartPulse className="h-6 w-6" /> :
                       feat.icon === 'shield' ? <ShieldCheck className="h-6 w-6" /> :
                       feat.icon === 'sparkles' ? <Sparkles className="h-6 w-6" /> :
                       <Leaf className="h-6 w-6" />}
                    </div>
                    <h3 className="font-heading font-bold text-forest-deep text-base">{feat.title}</h3>
                    <p className="text-xs text-charcoal-muted leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {/* A+ Section 2: Botanical Ingredients Breakdown */}
          {hasBotanical && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <span className="text-xs font-bold text-brand uppercase tracking-wider">
                {product.botanicalIngredients?.badge || 'Botanical Ingredients'}
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep">
                {product.botanicalIngredients?.heading || 'Key Herbal Actives'}
              </h2>
              {product.botanicalIngredients?.description ? (
                <p className="text-xs text-charcoal-muted">
                  {product.botanicalIngredients.description}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {product.botanicalIngredients.herbs.map((herb, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-sand/30 border border-sand-border hover:border-forest/40 hover:bg-sand/60 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-forest uppercase tracking-wider">
                      {herb.sanskrit || `Herb #${idx + 1}`}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-forest/10 text-forest text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>
                  <h4 className="font-heading font-bold text-forest-deep text-base">{herb.name}</h4>
                  {herb.role ? <div className="text-xs font-semibold text-brand">{herb.role}</div> : null}
                  {herb.desc ? <p className="text-xs text-charcoal-muted leading-relaxed">{herb.desc}</p> : null}
                </div>
              ))}
            </div>
          </div>
          )}

          {/* A+ Section 3: How To Consume & Course Journey */}
          {hasUsage && (
          <div className="bg-forest-deep text-white rounded-3xl p-5 sm:p-8 lg:p-10 shadow-botanical relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-3 mb-12">
              <span className="text-xs font-bold text-gold uppercase tracking-wider">{product.usageInstructions?.badge || 'Usage Information'}</span>
              <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-white">
                {product.usageInstructions?.heading || 'Directions & Storage'}
              </h2>
              {product.usageInstructions?.description ? (
                <p className="text-xs text-emerald-200/90 leading-relaxed">
                  {product.usageInstructions.description}
                </p>
              ) : null}
            </div>

            {/* Daily Steps */}
            {Array.isArray(product.usageInstructions?.steps) && product.usageInstructions.steps.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 mb-12">
                {product.usageInstructions.steps.map((step, idx) => (
                  <div key={idx} className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/15 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-gold text-forest-deep font-extrabold text-lg flex items-center justify-center mx-auto shadow-md">
                      {step.stepNumber || idx + 1}
                    </div>
                    <h4 className="font-heading font-bold text-lg text-white">{step.title}</h4>
                    <p className="text-xs text-emerald-100/80 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Course Progression Timeline */}
            {product.usageInstructions?.showProgression !== false && Array.isArray(product.usageInstructions?.progressionStages) && product.usageInstructions.progressionStages.length > 0 && (
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-6 border border-white/15 relative z-10 space-y-4">
                <h4 className="text-center font-heading font-bold text-gold text-lg">
                  {product.usageInstructions?.progressionHeading || 'Recommended Course Progression'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {product.usageInstructions.progressionStages.map((stg, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-black/20 border border-white/10 space-y-1">
                      <div className="text-amber-300 font-bold uppercase text-[10px]">{stg.stage}</div>
                      <div className="font-bold text-white text-sm">{stg.title}</div>
                      <p className="text-emerald-100/70 text-[11px]">{stg.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}

          {/* A+ Section 4: Comparison Table */}
          {hasComparison && (
          <div className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 border border-sand-border shadow-card overflow-hidden w-full">
            <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-2">
              <span className="text-xs font-bold text-forest uppercase tracking-wider">
                {product.comparisonTable?.badge || 'Product Overview'}
              </span>
              <h2 className="font-heading text-xl sm:text-3xl font-extrabold text-forest-deep">
                {product.comparisonTable?.heading || 'Why Fibax Pharma Stands Out'}
              </h2>
              {product.comparisonTable?.description ? (
                <p className="text-xs text-charcoal-muted">
                  {product.comparisonTable.description}
                </p>
              ) : null}
            </div>

            <div className="w-full overflow-x-auto scrollbar-thin rounded-xl border border-sand-border/60">
              <table className="w-full min-w-[480px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-sand-border text-xs uppercase font-bold text-charcoal-muted bg-sand/30">
                    <th className="py-3 px-3 sm:px-4">Feature / Standard</th>
                    <th className="py-3 px-3 sm:px-4 text-forest bg-forest/5 font-extrabold">Fibax Pharma</th>
                    <th className="py-3 px-3 sm:px-4">{product.comparisonTable?.competitorHeader || 'Conventional Market Products'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border text-xs">
                  {product.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-sand/10 transition-colors">
                      <td className="py-3 px-3 sm:px-4 font-semibold text-charcoal">{row.feature}</td>
                      <td className="py-3 px-3 sm:px-4 font-bold text-forest bg-forest/5">
                        <div className="flex items-center gap-1.5">
                          <Check className="h-4 w-4 text-forest flex-shrink-0" />
                          <span>{row.fibax}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-charcoal-muted">{row.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}

          {/* A+ Section 5: Customer Reviews System */}
          <CustomerReviewsSection product={product} />

          {/* A+ Section 6: Interactive Frequently Asked Questions */}
          {hasFaqs && (
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-sand-border shadow-card">
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
              <span className="text-xs font-bold text-forest uppercase tracking-wider">
                {product.faqsConfig?.badge || 'Everything You Need to Know'}
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep">
                {product.faqsConfig?.heading || 'Frequently Asked Questions'}
              </h2>
              {product.faqsConfig?.description ? (
                <p className="text-xs text-charcoal-muted">
                  {product.faqsConfig.description}
                </p>
              ) : null}
            </div>

            <div className="max-w-3xl mx-auto space-y-3">
              {product.faqsConfig.items.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border border-sand-border rounded-2xl overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-heading font-bold text-sm text-forest-deep hover:bg-sand/40 transition-colors"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-brand flex-shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-charcoal-muted flex-shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 sm:p-5 pt-0 text-xs text-charcoal leading-relaxed bg-sand/20 border-t border-sand-border/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* A+ Section 7: Related Formulations Carousel */}
          {relatedProducts.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-forest-deep">
                    Complementary Herbal Products
                  </h3>
                  <p className="text-xs text-charcoal-muted">
                    Frequently explored together for daily wellness routines.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
                {relatedProducts.map((relProduct) => (
                  <ProductCard
                    key={relProduct.id}
                    product={sanitizeProductForPdpDisplay(relProduct)}
                    onSelectProduct={onSelectProduct}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Sticky Bottom Mobile Add-To-Cart Conversion Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-md border-t border-sand-border shadow-2xl px-3 sm:px-6 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 w-full">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <img
              src={product.featuredImage}
              alt={product.title}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-contain bg-sand p-1 border border-sand-border flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h4 className="font-heading font-bold text-xs text-charcoal truncate">{product.title}</h4>
              <div className="flex items-baseline gap-1.5 sm:gap-2">
                <span className="font-extrabold text-forest text-xs sm:text-sm">{formatPrice(currentPrice)}</span>
                {regularMrpForPack > currentPrice && (
                  <span className="text-[10px] sm:text-[11px] text-charcoal-muted line-through">{formatPrice(regularMrpForPack)}</span>
                )}
                {isTcEnabled && currentPack && (
                  <span className="text-[9px] sm:text-[10px] text-brand font-bold truncate hidden xs:inline sm:inline">({currentPack.name})</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {isOutOfStock ? (
              <button
                disabled
                className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-sand text-charcoal-muted text-[11px] sm:text-xs font-bold uppercase tracking-wide cursor-not-allowed flex items-center gap-1.5 border border-sand-border"
              >
                <AlertCircle className="h-3.5 w-3.5 text-charcoal-subtle" />
                <span>Out of Stock</span>
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold uppercase tracking-wide transition-all shadow-sm hover:shadow-orange-glow flex items-center gap-1.5 touch-manipulation active:scale-98"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Cart</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
