import React from 'react';
import {
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Droplets,
  Scale,
  Info
} from 'lucide-react';

function renderModuleIcon(iconName, className = 'h-5 w-5') {
  switch (iconName) {
    case 'package':
      return <Package className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'check':
      return <CheckCircle2 className={className} />;
    case 'droplet':
      return <Droplets className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'info':
      return <Info className={className} />;
    case 'leaf':
    default:
      return <Leaf className={className} />;
  }
}

/**
 * Renders desktop and mobile A+ images cleanly without distortion.
 * When `forceViewport` is set ('desktop' | 'mobile' for Admin live preview),
 * displays the matching asset immediately regardless of browser window width.
 */
function ResponsiveAplusImage({
  desktopImage,
  mobileImage,
  altText,
  fallbackTitle,
  forceViewport = null,
  className = 'w-full h-auto object-contain block'
}) {
  const desktopSrc = desktopImage || mobileImage || '';
  const mobileSrc = mobileImage || desktopImage || '';
  if (!desktopSrc && !mobileSrc) return null;

  const alt = altText || fallbackTitle || 'Fibax product detail image';

  if (forceViewport === 'mobile') {
    return (
      <img
        src={mobileSrc}
        alt={alt}
        className={className}
        loading="lazy"
      />
    );
  }
  if (forceViewport === 'desktop') {
    return (
      <img
        src={desktopSrc}
        alt={alt}
        className={className}
        loading="lazy"
      />
    );
  }

  return (
    <>
      <img
        src={desktopSrc}
        alt={alt}
        className={`hidden md:block ${className}`}
        loading="lazy"
      />
      <img
        src={mobileSrc}
        alt={alt}
        className={`block md:hidden ${className}`}
        loading="lazy"
      />
    </>
  );
}

function HeroBannerModule({ mod, product, forceViewport }) {
  const hasImage = Boolean(mod.desktopImage || mod.mobileImage);
  const highlights = Array.isArray(mod.highlights) ? mod.highlights.filter(Boolean) : [];
  const isCompactStack = forceViewport === 'mobile';

  return (
    <section
      data-aplus-module-type="hero_banner"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl border border-sand-border shadow-card overflow-hidden"
    >
      {hasImage ? (
        <div className="w-full bg-forest-deep overflow-hidden">
          <ResponsiveAplusImage
            desktopImage={mod.desktopImage}
            mobileImage={mod.mobileImage}
            altText={mod.altText}
            fallbackTitle={mod.heading || product?.title}
            forceViewport={forceViewport}
            className="w-full h-auto block"
          />
        </div>
      ) : null}

      {(mod.heading || mod.subheading || mod.description || highlights.length > 0) && (
        <div className="bg-forest-deep text-white px-5 py-5 sm:px-8 sm:py-6 border-t border-gold/25">
          <div className={`flex flex-col ${isCompactStack ? '' : 'lg:flex-row lg:items-center lg:justify-between'} gap-4`}>
            <div className="space-y-1.5 max-w-3xl">
              {mod.badge ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold text-[10px] font-bold uppercase tracking-widest">
                  <Sparkles className="h-3 w-3" />
                  <span>{mod.badge}</span>
                </span>
              ) : null}
              {mod.heading ? (
                <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight">
                  {mod.heading}
                </h2>
              ) : null}
              {mod.subheading ? (
                <p className="text-xs sm:text-sm font-semibold text-gold/95">
                  {mod.subheading}
                </p>
              ) : null}
              {mod.description ? (
                <p className="text-xs text-emerald-100/90 leading-relaxed">
                  {mod.description}
                </p>
              ) : null}
            </div>

            {highlights.length > 0 && (
              <div className={`flex flex-wrap gap-2 ${isCompactStack ? '' : 'lg:justify-end'}`}>
                {highlights.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold flex-shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function ImageWithTextModule({ mod, product, forceViewport }) {
  const hasImage = Boolean(mod.desktopImage || mod.mobileImage);
  const imageFirst = mod.imagePosition === 'left';
  const highlights = Array.isArray(mod.highlights) ? mod.highlights.filter(Boolean) : [];
  const isCompactStack = forceViewport === 'mobile';

  return (
    <section
      data-aplus-module-type="image_with_text"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card overflow-hidden"
    >
      <div
        className={`grid grid-cols-1 ${isCompactStack ? '' : 'lg:grid-cols-12'} gap-6 lg:gap-10 items-center`}
      >
        <div
          className={`${isCompactStack ? '' : 'lg:col-span-6'} space-y-4 ${
            imageFirst && !isCompactStack ? 'lg:order-2' : ''
          }`}
        >
          {mod.badge ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/10 text-forest text-[11px] font-bold uppercase tracking-wider">
              <Leaf className="h-3.5 w-3.5 text-forest" />
              <span>{mod.badge}</span>
            </span>
          ) : null}

          {mod.heading ? (
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep leading-tight">
              {mod.heading}
            </h2>
          ) : null}

          {mod.subheading ? (
            <p className="text-xs sm:text-sm font-bold text-brand uppercase tracking-wide">
              {mod.subheading}
            </p>
          ) : null}

          {mod.description ? (
            <p className="text-sm text-charcoal leading-relaxed whitespace-pre-line">
              {mod.description}
            </p>
          ) : null}

          {highlights.length > 0 && (
            <ul className="space-y-2.5 pt-2">
              {highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal font-medium bg-sand/40 px-3.5 py-2.5 rounded-xl border border-sand-border/80"
                >
                  <CheckCircle2 className="h-4 w-4 text-forest flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasImage && (
          <div
            className={`${isCompactStack ? '' : 'lg:col-span-6'} ${
              imageFirst && !isCompactStack ? 'lg:order-1' : ''
            }`}
          >
            <div className="rounded-2xl bg-sand/40 border border-sand-border p-4 sm:p-6 flex items-center justify-center overflow-hidden">
              <ResponsiveAplusImage
                desktopImage={mod.desktopImage}
                mobileImage={mod.mobileImage}
                altText={mod.altText}
                fallbackTitle={mod.heading || product?.title}
                forceViewport={forceViewport}
                className="w-auto max-w-full max-h-[420px] h-auto object-contain mx-auto rounded-xl"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function FullWidthImageModule({ mod, product, forceViewport }) {
  const hasImage = Boolean(mod.desktopImage || mod.mobileImage);

  return (
    <section
      data-aplus-module-type="full_width_image"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl border border-sand-border shadow-card overflow-hidden"
    >
      {(mod.badge || mod.heading || mod.subheading) && (
        <div className="px-5 py-5 sm:px-8 border-b border-sand-border/70 bg-sand/25 text-center space-y-1.5">
          {mod.badge ? (
            <span className="text-[11px] font-bold text-brand uppercase tracking-wider">
              {mod.badge}
            </span>
          ) : null}
          {mod.heading ? (
            <h2 className="font-heading text-xl sm:text-3xl font-extrabold text-forest-deep">
              {mod.heading}
            </h2>
          ) : null}
          {mod.subheading ? (
            <p className="text-xs text-charcoal-muted max-w-2xl mx-auto">
              {mod.subheading}
            </p>
          ) : null}
        </div>
      )}

      {hasImage ? (
        <div className="w-full bg-sand/20">
          <ResponsiveAplusImage
            desktopImage={mod.desktopImage}
            mobileImage={mod.mobileImage}
            altText={mod.altText}
            fallbackTitle={mod.heading || product?.title}
            forceViewport={forceViewport}
            className="w-auto max-w-full max-h-[540px] h-auto object-contain mx-auto block"
          />
        </div>
      ) : null}

      {mod.description ? (
        <div className="px-5 py-4 sm:px-8 bg-white border-t border-sand-border/60">
          <p className="text-xs sm:text-sm text-charcoal text-center max-w-3xl mx-auto leading-relaxed">
            {mod.description}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function ThreeColumnFeaturesModule({ mod, forceViewport }) {
  const cards = Array.isArray(mod.cards) ? mod.cards : [];
  const isCompactStack = forceViewport === 'mobile';

  return (
    <section
      data-aplus-module-type="three_column_features"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card"
    >
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        {mod.badge ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/10 text-forest text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span>{mod.badge}</span>
          </span>
        ) : null}
        {mod.heading ? (
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep">
            {mod.heading}
          </h2>
        ) : null}
        {mod.subheading ? (
          <p className="text-xs sm:text-sm font-medium text-charcoal-muted">
            {mod.subheading}
          </p>
        ) : null}
        {mod.description ? (
          <p className="text-xs text-charcoal-muted leading-relaxed">
            {mod.description}
          </p>
        ) : null}
      </div>

      {cards.length > 0 && (
        <div className={`grid grid-cols-1 ${isCompactStack ? '' : 'md:grid-cols-3'} gap-5`}>
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-sand/35 border border-sand-border hover:border-forest/35 transition-colors flex flex-col items-center text-center space-y-3"
            >
              {card.image ? (
                <div className="w-full h-36 rounded-xl bg-white border border-sand-border overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={card.image}
                    alt={card.altText || card.title}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-forest text-white flex items-center justify-center shadow-sm border border-gold/30">
                  {renderModuleIcon(card.icon, 'h-6 w-6 text-gold')}
                </div>
              )}

              {card.subtitle ? (
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                  {card.subtitle}
                </span>
              ) : null}
              <h3 className="font-heading font-bold text-base text-forest-deep">
                {card.title}
              </h3>
              {card.description ? (
                <p className="text-xs text-charcoal-muted leading-relaxed">
                  {card.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function IngredientGridModule({ mod, product, forceViewport }) {
  const cards = Array.isArray(mod.cards) ? mod.cards : [];
  const hasShowcase = Boolean(mod.desktopImage || mod.mobileImage);
  const isCompactStack = forceViewport === 'mobile';

  return (
    <section
      data-aplus-module-type="ingredient_grid"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card space-y-8"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2">
        {mod.badge ? (
          <span className="text-xs font-bold text-brand uppercase tracking-wider">
            {mod.badge}
          </span>
        ) : null}
        {mod.heading ? (
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep">
            {mod.heading}
          </h2>
        ) : null}
        {mod.subheading ? (
          <p className="text-xs sm:text-sm font-semibold text-forest">
            {mod.subheading}
          </p>
        ) : null}
        {mod.description ? (
          <p className="text-xs text-charcoal-muted leading-relaxed">
            {mod.description}
          </p>
        ) : null}
      </div>

      {hasShowcase && (
        <div className="rounded-2xl overflow-hidden border border-sand-border bg-sand/30">
          <ResponsiveAplusImage
            desktopImage={mod.desktopImage}
            mobileImage={mod.mobileImage}
            altText={mod.altText}
            fallbackTitle={mod.heading || product?.title}
            forceViewport={forceViewport}
            className="w-auto max-w-full max-h-[460px] h-auto object-contain mx-auto block"
          />
        </div>
      )}

      {cards.length > 0 && (
        <div className={`grid grid-cols-1 ${isCompactStack ? '' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4 sm:gap-5`}>
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-sand/30 border border-sand-border hover:border-forest/40 hover:bg-sand/50 transition-all space-y-2.5 flex flex-col"
            >
              {card.image ? (
                <div className="w-full h-36 rounded-xl bg-white border border-sand-border/80 overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={card.image}
                    alt={card.altText || card.title}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                    loading="lazy"
                  />
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-forest uppercase tracking-wider">
                  {card.subtitle || `Botanical #${idx + 1}`}
                </span>
                <span className="w-6 h-6 rounded-full bg-forest/10 text-forest text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
              </div>

              <h3 className="font-heading font-bold text-forest-deep text-base">
                {card.title}
              </h3>

              {card.description ? (
                <p className="text-xs text-charcoal-muted leading-relaxed">
                  {card.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ProductGalleryModule({ mod, forceViewport }) {
  const cards = Array.isArray(mod.cards) ? mod.cards : [];
  const isCompactStack = forceViewport === 'mobile';

  return (
    <section
      data-aplus-module-type="product_gallery"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-sand-border shadow-card space-y-6"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2">
        {mod.badge ? (
          <span className="text-xs font-bold text-forest uppercase tracking-wider">
            {mod.badge}
          </span>
        ) : null}
        {mod.heading ? (
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-forest-deep">
            {mod.heading}
          </h2>
        ) : null}
        {mod.subheading ? (
          <p className="text-xs sm:text-sm text-charcoal-muted">
            {mod.subheading}
          </p>
        ) : null}
        {mod.description ? (
          <p className="text-xs text-charcoal-muted leading-relaxed">
            {mod.description}
          </p>
        ) : null}
      </div>

      {cards.length > 0 && (
        <div
          className={`grid grid-cols-1 ${
            isCompactStack
              ? ''
              : cards.length === 2
              ? 'md:grid-cols-2'
              : 'md:grid-cols-2 lg:grid-cols-3'
          } gap-5`}
        >
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-sand-border bg-sand/25 overflow-hidden flex flex-col"
            >
              {card.image ? (
                <div className="bg-white p-4 border-b border-sand-border/70 flex items-center justify-center aspect-[16/10] overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.altText || card.title}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                    loading="lazy"
                  />
                </div>
              ) : null}
              <div className="p-4 sm:p-5 space-y-1.5 flex-1">
                {card.subtitle ? (
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand">
                    {card.subtitle}
                  </div>
                ) : null}
                <h3 className="font-heading font-bold text-base text-forest-deep">
                  {card.title}
                </h3>
                {card.description ? (
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {card.description}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ProductInformationModule({ mod }) {
  const rows = Array.isArray(mod.infoRows) ? mod.infoRows.filter((r) => r && (r.label || r.value)) : [];

  return (
    <section
      id="important-information"
      data-aplus-module-type="product_information"
      data-aplus-module-id={mod.id}
      className="bg-white rounded-3xl border-2 border-forest/15 shadow-card overflow-hidden"
    >
      <div className="px-5 py-4 sm:px-8 sm:py-5 bg-sand/50 border-b border-sand-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-forest uppercase tracking-wider">
            <Info className="h-3.5 w-3.5 text-forest" />
            <span>{mod.badge || 'Important Information'}</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-forest-deep">
            {mod.heading || 'Important Information'}
          </h2>
          {mod.subheading ? (
            <p className="text-xs text-charcoal-muted">{mod.subheading}</p>
          ) : null}
        </div>
      </div>

      {mod.description ? (
        <div className="px-5 py-3 sm:px-8 bg-amber-50/50 border-b border-sand-border/70 text-xs text-charcoal">
          {mod.description}
        </div>
      ) : null}

      {rows.length > 0 && (
        <div className="divide-y divide-sand-border">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 px-5 py-4 sm:px-8 text-xs sm:text-sm ${
                idx % 2 === 1 ? 'bg-sand/20' : 'bg-white'
              }`}
            >
              <div className="md:col-span-4 font-bold text-forest-deep">
                {row.label}
              </div>
              <div className="md:col-span-8 text-charcoal leading-relaxed whitespace-pre-line">
                {row.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function APlusContentRenderer({ modules = [], product = null, forceViewport = null }) {
  if (!Array.isArray(modules) || modules.length === 0) return null;

  const activeModules = [...modules]
    .filter((m) => m && m.enabled !== false && m.status !== 'draft')
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  if (activeModules.length === 0) return null;

  return (
    <div data-aplus-container="true" className="space-y-8 sm:space-y-10">
      {activeModules.map((mod) => {
        switch (mod.type) {
          case 'hero_banner':
            return <HeroBannerModule key={mod.id} mod={mod} product={product} forceViewport={forceViewport} />;
          case 'image_with_text':
            return <ImageWithTextModule key={mod.id} mod={mod} product={product} forceViewport={forceViewport} />;
          case 'full_width_image':
            return <FullWidthImageModule key={mod.id} mod={mod} product={product} forceViewport={forceViewport} />;
          case 'three_column_features':
            return <ThreeColumnFeaturesModule key={mod.id} mod={mod} forceViewport={forceViewport} />;
          case 'ingredient_grid':
            return <IngredientGridModule key={mod.id} mod={mod} product={product} forceViewport={forceViewport} />;
          case 'product_gallery':
            return <ProductGalleryModule key={mod.id} mod={mod} forceViewport={forceViewport} />;
          case 'product_information':
            return <ProductInformationModule key={mod.id} mod={mod} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
