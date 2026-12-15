import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import {
  ShieldCheck,
  Leaf,
  Building2,
  CheckCircle2,
  Package,
  Target,
  Eye,
  Droplets,
  Sparkles,
  ArrowRight,
  FileCheck2
} from 'lucide-react';

const ABOUT_HIGHLIGHTS = [
  { label: 'Delivery Coverage', value: 'Pan-India', sub: 'Orders Shipped Nationwide' },
  { label: 'Manufacturing Model', value: 'Licensed', sub: 'Third-Party Partner Units' },
  { label: 'Product Portfolio', value: 'Multi-Format', sub: 'Oils, Syrups, Powders & Care' },
  { label: 'Product Disclosures', value: 'Transparent', sub: 'Clear Ingredient Information' },
  { label: 'Customer Assistance', value: 'Dedicated', sub: 'Responsive Support Team' },
  { label: 'Checkout & Dispatch', value: 'COD & UPI', sub: 'Delhivery Order Tracking' }
];

const LEGACY_BANNER_HEADINGS = new Set([
  'Pioneering Pure Ayurvedic Healthcare & Natural Wellness',
]);

const DEFAULT_TRUST_POINTS = [
  'Licensed Partner Manufacturing',
  'Botanical Ingredients',
  'Transparent Information',
  'Dedicated Customer Support'
];

export function About({ onNavigate }) {
  const [activeBanner, setActiveBanner] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchActiveBanner = async () => {
      try {
        const res = await apiRequest('/api/website/about-banners/active');
        if (isMounted && res.success && res.data) {
          setActiveBanner(res.data);
        }
      } catch (err) {
        // Fallback to null (uses default content)
      }
    };
    fetchActiveBanner();
    return () => { isMounted = false; };
  }, []);

  const isLegacyDefault =
    activeBanner?.id === 'banner_default' &&
    LEGACY_BANNER_HEADINGS.has(activeBanner?.heading);

  const badgeText = isLegacyDefault
    ? 'AYURVEDIC HERITAGE'
    : (activeBanner?.badgeText || 'AYURVEDIC HERITAGE');
  const heading = isLegacyDefault
    ? 'Herbal & Traditional Ayurvedic Formulations'
    : (activeBanner?.heading || 'Herbal & Traditional Ayurvedic Formulations');
  const description = isLegacyDefault
    ? 'Fibax Ayurveda is an Indian herbal and Ayurvedic wellness brand offering a range of traditional formulations, botanical oils, syrups, powders and personal care products.'
    : (activeBanner?.description || 'Fibax Ayurveda is an Indian herbal and Ayurvedic wellness brand offering a range of traditional formulations, botanical oils, syrups, powders and personal care products.');
  const primaryBtnText = isLegacyDefault
    ? 'Browse Formulations'
    : (activeBanner?.primaryBtnText || 'Browse Formulations');
  const primaryBtnUrl = activeBanner?.primaryBtnUrl || 'products';
  const secondaryBtnText = activeBanner?.secondaryBtnText || 'Contact Us';
  const secondaryBtnUrl = activeBanner?.secondaryBtnUrl || 'contact';
  const trustPoints = isLegacyDefault
    ? DEFAULT_TRUST_POINTS
    : (Array.isArray(activeBanner?.trustPoints) && activeBanner.trustPoints.length > 0
      ? activeBanner.trustPoints
      : DEFAULT_TRUST_POINTS);
  const rawDesktop = activeBanner?.desktopImage || '';
  const desktopImage = !rawDesktop || /Untitled-1-1790161098413/i.test(rawDesktop)
    ? '/why-choose-collage.png'
    : rawDesktop;
  const rawMobile = activeBanner?.mobileImage || '';
  const mobileImage = !rawMobile || /Untitled-1-1790161098413/i.test(rawMobile)
    ? desktopImage
    : rawMobile;

  return (
    <div className="w-full bg-white">
      {/* 1. Page Hero Banner (Dynamic from Admin Portal) */}
      <section className="relative py-16 sm:py-20 bg-forest-deep text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#84cc16_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Content Column */}
            <div className={`${(desktopImage || mobileImage) ? 'lg:col-span-7' : 'lg:col-span-12'} text-center sm:text-left`}>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-leaf/20 text-leaf border border-leaf/30 text-xs font-bold uppercase tracking-wider mb-4">
                <Leaf className="h-3.5 w-3.5" />
                <span>{badgeText}</span>
              </span>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {heading}
              </h1>

              {description && (
                <p className="mt-4 text-sm sm:text-base text-sand-warm/80 leading-relaxed max-w-3xl">
                  {description}
                </p>
              )}

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap gap-4 justify-center sm:justify-start">
                {primaryBtnText && (
                  <button
                    onClick={() => onNavigate && onNavigate(primaryBtnUrl || 'products')}
                    className="px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-orange-glow transition-all flex items-center gap-2"
                  >
                    <span>{primaryBtnText}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {secondaryBtnText && (
                  <button
                    onClick={() => onNavigate && onNavigate(secondaryBtnUrl || 'contact')}
                    className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
                  >
                    {secondaryBtnText}
                  </button>
                )}
              </div>

              {/* Trust Points */}
              {trustPoints && trustPoints.length > 0 && (
                <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                  {trustPoints.map((tp, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-sand-warm/90">
                      <CheckCircle2 className="h-4 w-4 text-leaf flex-shrink-0" />
                      <span>{tp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Banner Image Column */}
            {(desktopImage || mobileImage) && (
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-md lg:max-w-none rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-sand/10 p-2">
                  <picture>
                    {mobileImage && <source media="(max-width: 640px)" srcSet={mobileImage} />}
                    <img
                      src={desktopImage || mobileImage}
                      alt="Fibax Ayurveda Herbal Formulations"
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith('/why-choose-collage.png')) {
                          e.currentTarget.src = '/why-choose-collage.png';
                        }
                      }}
                      className="w-full h-auto max-h-[380px] object-contain rounded-2xl"
                    />
                  </picture>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Brand Overview Highlights Ribbon */}
      <section className="py-10 bg-sand border-b border-sand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-center">
            {ABOUT_HIGHLIGHTS.map((stat, i) => (
              <div key={i} className="p-4 bg-white rounded-2xl border border-sand-border shadow-xs">
                <div className="text-lg sm:text-xl font-black text-forest">{stat.value}</div>
                <div className="text-xs font-bold text-charcoal mt-1">{stat.label}</div>
                <div className="text-[11px] text-charcoal-subtle mt-0.5">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. About Fibax Ayurveda */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-forest uppercase tracking-widest bg-forest/10 px-3 py-1 rounded-full inline-block mb-3">
                Who We Are
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-forest-deep leading-tight">
                About Fibax Ayurveda
              </h2>

              <div className="mt-5 space-y-4 text-sm text-charcoal-muted leading-relaxed">
                <p>
                  Fibax Ayurveda is an Indian herbal and Ayurvedic wellness brand offering a range of traditional formulations, botanical oils, syrups, powders and personal care products.
                </p>
                <p>
                  We work with licensed third-party manufacturing partners and focus on product quality, transparent product information and customer service.
                </p>
                <p>
                  Our product portfolio is developed around traditional Ayurvedic practices and botanical ingredients, with manufacturing carried out by appropriately licensed facilities.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2.5 text-xs font-bold text-forest">
                  <CheckCircle2 className="h-4 w-4 text-leaf" />
                  <span>Traditional Formulations</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-bold text-forest">
                  <CheckCircle2 className="h-4 w-4 text-leaf" />
                  <span>Licensed Partner Units</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-bold text-forest">
                  <CheckCircle2 className="h-4 w-4 text-leaf" />
                  <span>Transparent Product Info</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-bold text-forest">
                  <CheckCircle2 className="h-4 w-4 text-leaf" />
                  <span>Dedicated Customer Service</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-botanical border border-sand-border bg-sand/30 p-3">
                <img
                  src="/why-choose-collage.png"
                  alt="Traditional Ayurvedic botanical ingredients and herbal formulations"
                  className="w-full h-96 object-contain rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Approach, Vision & Manufacturing Standards Cards */}
      <section className="py-16 bg-sand border-y border-sand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-forest uppercase tracking-widest bg-forest/10 px-3 py-1 rounded-full inline-block mb-2">
              Guiding Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-deep">
              Our Portfolio, Vision &amp; Quality Standards
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-2">
              Focused on traditional Ayurvedic formulations, licensed partner manufacturing, and reliable customer support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Portfolio Approach */}
            <div className="bg-white p-8 rounded-2xl border border-sand-border shadow-subtle hover:shadow-botanical transition-all">
              <div className="w-12 h-12 rounded-xl bg-forest/10 text-forest flex items-center justify-center mb-5">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-forest-deep mb-2">OUR PORTFOLIO</h3>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                Our product portfolio is developed around traditional Ayurvedic practices and botanical ingredients, with manufacturing carried out by appropriately licensed facilities.
              </p>
            </div>

            {/* Our Vision */}
            <div className="bg-white p-8 rounded-2xl border border-sand-border shadow-subtle hover:shadow-botanical transition-all">
              <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center mb-5">
                <Eye className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-forest-deep mb-2">OUR VISION</h3>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                To make Ayurvedic and herbal wellness products accessible to customers across India through transparent product information and reliable customer support.
              </p>
            </div>

            {/* Our Manufacturing & Quality Standards */}
            <div className="bg-white p-8 rounded-2xl border border-sand-border shadow-subtle hover:shadow-botanical transition-all">
              <div className="w-12 h-12 rounded-xl bg-leaf/20 text-leaf-dark flex items-center justify-center mb-5">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-forest-deep mb-2">OUR MANUFACTURING &amp; QUALITY STANDARDS</h3>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                We collaborate with licensed manufacturing partners and evaluate relevant manufacturing credentials and quality documentation. Applicable manufacturing licences and certifications are maintained by the respective manufacturing facilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Partner Formats & Handling Overview */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-sand border border-sand-border">
                  <Droplets className="h-6 w-6 text-forest mb-2" />
                  <h4 className="text-sm font-bold text-forest-deep">Syrups &amp; Juices</h4>
                  <p className="text-xs text-charcoal-muted mt-1">Botanical syrups and herbal decoctions packed in sealed bottles.</p>
                </div>
                <div className="p-5 rounded-2xl bg-sand border border-sand-border">
                  <FileCheck2 className="h-6 w-6 text-brand mb-2" />
                  <h4 className="text-sm font-bold text-forest-deep">Quality Documentation</h4>
                  <p className="text-xs text-charcoal-muted mt-1">Manufacturing credentials and batch documentation reviewed with partners.</p>
                </div>
                <div className="p-5 rounded-2xl bg-sand border border-sand-border">
                  <Building2 className="h-6 w-6 text-leaf-dark mb-2" />
                  <h4 className="text-sm font-bold text-forest-deep">Capsules &amp; Powders</h4>
                  <p className="text-xs text-charcoal-muted mt-1">Traditional churnas and capsule blends produced by licensed partner facilities.</p>
                </div>
                <div className="p-5 rounded-2xl bg-sand border border-sand-border">
                  <Package className="h-6 w-6 text-emerald-600 mb-2" />
                  <h4 className="text-sm font-bold text-forest-deep">Oils &amp; Personal Care</h4>
                  <p className="text-xs text-charcoal-muted mt-1">Botanical oils, facewashes, and herbal soaps in retail packaging.</p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <span className="text-xs font-bold text-forest uppercase tracking-widest bg-forest/10 px-3 py-1 rounded-full inline-block mb-3">
                Licensed Partner Network
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-forest-deep leading-tight">
                Manufactured Through Appropriately Licensed Facilities
              </h2>
              <p className="mt-4 text-sm text-charcoal-muted leading-relaxed">
                We work with licensed third-party manufacturing partners and focus on product quality, transparent product information and customer service. Applicable manufacturing licences and certifications are maintained by the respective manufacturing facilities.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => onNavigate && onNavigate('products')}
                  className="inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-forest-light group"
                >
                  <span>Explore Our Herbal Formulations</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Manufacturing & Quality Standards Strip */}
      <section className="py-12 bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-lg font-bold text-white mb-2">Our Manufacturing &amp; Quality Standards</h3>
          <p className="text-xs sm:text-sm text-sand-warm/80 max-w-3xl mx-auto mb-8 leading-relaxed">
            We collaborate with licensed manufacturing partners and evaluate relevant manufacturing credentials and quality documentation. Applicable manufacturing licences and certifications are maintained by the respective manufacturing facilities.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
            <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold">
              Licensed Third-Party Partners
            </div>
            <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold">
              Credential &amp; Quality Documentation Review
            </div>
            <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold">
              Facility-Maintained Licences &amp; Certifications
            </div>
            <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold">
              Transparent Product Information
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call-to-Action */}
      <section className="py-16 bg-sand text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-black text-forest-deep">
            Explore Our Ayurvedic &amp; Herbal Formulations
          </h2>
          <p className="text-sm text-charcoal-muted mt-3 max-w-2xl mx-auto">
            Browse our range of traditional formulations, botanical oils, syrups, powders, and personal care products with transparent information and reliable customer support across India.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => onNavigate && onNavigate('products')}
              className="px-8 py-3.5 rounded-xl bg-brand text-white font-bold text-sm hover:bg-brand-hover shadow-orange-glow transition-all flex items-center gap-2"
            >
              <span>Shop All Formulations</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate && onNavigate('contact')}
              className="px-8 py-3.5 rounded-xl bg-white text-forest border border-sand-border font-bold text-sm hover:bg-sand-warm shadow-xs transition-all"
            >
              Contact Customer Support
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
