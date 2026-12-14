import React, { useState, useMemo, useEffect } from 'react';
import { ProductCard } from '../components/common/ProductCard/ProductCard';
import {
  isProductInCategory,
  isProductInConcern,
  isProductInCollection
} from '../utils/categoryUtils';
import {
  PRODUCTS_FORMAT_LABELS,
  buildShopByCategoryGroups,
  getActiveFilterLabel
} from '../utils/catalogFilterLabels';
import {
  SlidersHorizontal,
  Package,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  LayoutGrid,
  Sun,
  Award,
  X
} from 'lucide-react';

const GROUP_ICONS = {
  'herbal-products': Package,
  'health-wellness': ShieldCheck,
  'personal-care': Sun,
  'special-collections': Award,
};

export function Products({
  products = [],
  initialCategory = 'all',
  initialConcern = 'all',
  initialCollection = 'all',
  onSelectProduct,
  onNavigate,
  onFilterStateChange
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [selectedConcern, setSelectedConcern] = useState(initialConcern || 'all');
  const [selectedCollection, setSelectedCollection] = useState(initialCollection || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(true);
  const [openAccordionGroups, setOpenAccordionGroups] = useState({
    'herbal-products': true,
    'health-wellness': false,
    'personal-care': false,
    'special-collections': false,
  });

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    setSelectedConcern(initialConcern || 'all');
  }, [initialConcern]);

  useEffect(() => {
    setSelectedCollection(initialCollection || 'all');
  }, [initialCollection]);

  const categoryGroups = useMemo(() => buildShopByCategoryGroups(products), [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Filter by Health & Wellness / Personal Concern
    if (selectedConcern && selectedConcern !== 'all') {
      result = result.filter((p) => isProductInConcern(p, selectedConcern));
    }

    // 2. Filter by Herbal Format / Sub-Category / Combos
    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter((p) => isProductInCategory(p, selectedCategory));
    }

    // 3. Filter by Special Collection
    if (selectedCollection && selectedCollection !== 'all') {
      result = result.filter((p) => isProductInCollection(p, selectedCollection));
    }

    // 4. Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.subtitle?.toLowerCase().includes(q) ||
          p.shortDesc?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          (Array.isArray(p.keyBenefits) &&
            p.keyBenefits.some((b) => typeof b === 'string' && b.toLowerCase().includes(q))) ||
          (typeof p.ingredients === 'string' && p.ingredients.toLowerCase().includes(q)) ||
          (Array.isArray(p.ingredients) &&
            p.ingredients.some((ing) => (typeof ing === 'string' ? ing : ing.name)?.toLowerCase().includes(q)))
      );
    }

    // 5. Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.salePrice - b.salePrice);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.salePrice - a.salePrice);
    } else if (sortBy === 'rating') {
      result.sort(
        (a, b) =>
          parseFloat(b.ratingAverage || b.rating || 0) - parseFloat(a.ratingAverage || a.rating || 0)
      );
    } else {
      result.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
    }

    return result;
  }, [products, selectedCategory, selectedConcern, selectedCollection, searchQuery, sortBy]);

  const syncUrlAndParent = (nextCategory, nextConcern, nextCollection) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory);
    if (nextConcern && nextConcern !== 'all') params.set('concern', nextConcern);
    if (nextCollection && nextCollection !== 'all') params.set('collection', nextCollection);

    const qs = params.toString();
    const newUrl = window.location.pathname + (qs ? `?${qs}` : '');
    window.history.replaceState(null, '', newUrl);

    if (onFilterStateChange) {
      onFilterStateChange({
        category: nextCategory,
        concern: nextConcern,
        collection: nextCollection,
      });
    }
  };

  const handleSelectNavItem = (item) => {
    let nextCategory = 'all';
    let nextConcern = 'all';
    let nextCollection = 'all';

    if (item.filterType === 'category') {
      nextCategory = item.slug;
    } else if (item.filterType === 'concern') {
      nextConcern = item.slug;
    } else if (item.filterType === 'collection') {
      nextCollection = item.slug;
    }

    setSelectedCategory(nextCategory);
    setSelectedConcern(nextConcern);
    setSelectedCollection(nextCollection);
    syncUrlAndParent(nextCategory, nextConcern, nextCollection);
  };

  const isNavItemActive = (item) => {
    if (item.filterType === 'category') return selectedCategory === item.slug;
    if (item.filterType === 'concern') return selectedConcern === item.slug;
    if (item.filterType === 'collection') return selectedCollection === item.slug;
    return false;
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedConcern('all');
    setSelectedCollection('all');
    setSearchQuery('');
    setSortBy('featured');
    syncUrlAndParent('all', 'all', 'all');
  };

  const toggleAccordionGroup = (groupId) => {
    setOpenAccordionGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const isAnyFilterActive =
    selectedCategory !== 'all' ||
    selectedConcern !== 'all' ||
    selectedCollection !== 'all' ||
    Boolean(searchQuery.trim());

  const isAllProductsSelected =
    selectedCategory === 'all' &&
    selectedConcern === 'all' &&
    selectedCollection === 'all';

  const activeFilterLabel = getActiveFilterLabel({
    category: selectedCategory,
    concern: selectedConcern,
    collection: selectedCollection,
  });

  return (
    <div className="bg-sand-warm min-h-screen pb-16">
      {/* 1. Shop by Category Multi-Column Mega Navigation (Desktop) & Accordion (Mobile/Tablet) */}
      <section
        aria-label="Shop by Category Navigation"
        className="bg-gradient-to-b from-leaf-soft/35 via-white to-white border-b border-sand-border py-4 sm:py-6"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-sand-border shadow-xs overflow-hidden">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-forest-deep/[0.03] border-b border-sand-border">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-forest text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <LayoutGrid className="h-4 w-4" />
                </span>
                <div>
                  <h1 className="text-sm sm:text-base font-extrabold text-forest-deep tracking-tight leading-tight">
                    Shop by Category
                  </h1>
                  <p className="text-[11px] sm:text-xs text-charcoal-muted hidden sm:block">
                    Browse authentic Ayurvedic formats, daily wellness, personal care, and value packs
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {activeFilterLabel && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-leaf-soft text-forest text-xs font-bold border border-leaf-border">
                    <span>{activeFilterLabel}</span>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      aria-label="Clear active category filter"
                      className="p-0.5 rounded-full hover:bg-forest/10 text-forest"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isAllProductsSelected
                      ? 'bg-forest text-white shadow-xs'
                      : 'bg-white text-forest border border-forest/30 hover:bg-leaf-soft'
                  }`}
                >
                  <span>{PRODUCTS_FORMAT_LABELS.all} ({products.length})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsCategoryMenuOpen((prev) => !prev)}
                  aria-expanded={isCategoryMenuOpen}
                  aria-controls="shop-by-category-panel"
                  data-testid="browse-categories-btn"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    isCategoryMenuOpen
                      ? 'bg-leaf-soft/70 text-forest border-forest/30 hover:bg-leaf-soft'
                      : 'bg-white text-charcoal hover:text-forest hover:bg-sand border-sand-border'
                  }`}
                >
                  <span>Browse Categories</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isCategoryMenuOpen ? 'rotate-180 text-forest' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {isCategoryMenuOpen && (
              <div id="shop-by-category-panel">
                {/* DESKTOP (lg+): Spacious 4-Column Mega Menu */}
                <div className="hidden lg:grid lg:grid-cols-4 divide-x divide-sand-border/80">
                {categoryGroups.map((group) => {
                  const IconComponent = GROUP_ICONS[group.id] || Package;
                  const isSpecialColumn = group.id === 'special-collections';

                  return (
                    <div
                      key={group.id}
                      data-category-column={group.id}
                      className="p-5 flex flex-col justify-between bg-white"
                    >
                      <div>
                        <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-sand-border/80">
                          <IconComponent
                            className={`h-4 w-4 flex-shrink-0 ${
                              isSpecialColumn ? 'text-brand' : 'text-forest'
                            }`}
                          />
                          <h2 className="text-xs font-extrabold uppercase tracking-wider text-forest-deep">
                            {group.title}
                          </h2>
                        </div>

                        <ul className="space-y-1">
                          {group.items.map((item) => {
                            const active = isNavItemActive(item);
                            return (
                              <li key={`${item.filterType}-${item.slug}`}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectNavItem(item)}
                                  data-filter-type={item.filterType}
                                  data-filter-slug={item.slug}
                                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-[13px] transition-all duration-150 group ${
                                    active
                                      ? 'bg-forest text-white font-bold shadow-xs'
                                      : item.accent
                                      ? 'text-brand font-bold bg-brand-soft/60 hover:bg-brand-soft'
                                      : 'text-charcoal font-medium hover:bg-leaf-soft/75 hover:text-forest hover:translate-x-0.5'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 min-w-0 truncate">
                                    {item.accent && !active && (
                                      <Sparkles className="h-3.5 w-3.5 text-brand flex-shrink-0" />
                                    )}
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 transition-colors ${
                                      active
                                        ? 'bg-white/20 text-white'
                                        : 'bg-sand text-charcoal-muted group-hover:bg-white group-hover:text-forest'
                                    }`}
                                  >
                                    {item.count}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {isSpecialColumn && (
                        <div className="mt-5 pt-4 border-t border-sand-border/70">
                          <div className="rounded-xl bg-gradient-to-br from-forest to-forest-dark p-4 text-white shadow-xs">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-leaf-soft/90">
                              Complete Range
                            </p>
                            <p className="text-xs text-white/90 mt-1 leading-relaxed">
                              Explore all {products.length} authentic Ayurvedic &amp; herbal formulations.
                            </p>
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white text-forest text-xs font-extrabold hover:bg-leaf-soft transition-colors"
                            >
                              <span>Shop All Products</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                </div>

                {/* MOBILE & TABLET (< lg): Responsive Accordion Category Navigation */}
                <div className="lg:hidden p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 items-start gap-2.5 bg-white">
                  {categoryGroups.map((group) => {
                    const IconComponent = GROUP_ICONS[group.id] || Package;
                    const isOpen = Boolean(openAccordionGroups[group.id]);
                    const hasActiveInGroup = group.items.some((item) => isNavItemActive(item));

                    return (
                      <div
                        key={group.id}
                        data-accordion-group={group.id}
                        className={`rounded-xl border transition-colors overflow-hidden ${
                          hasActiveInGroup
                            ? 'border-forest/40 bg-leaf-soft/20'
                            : 'border-sand-border bg-sand-warm/40'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleAccordionGroup(group.id)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-leaf-soft/40 transition-colors"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <IconComponent className="h-4 w-4 text-forest flex-shrink-0" />
                            <span className="text-xs font-extrabold uppercase tracking-wide text-forest-deep truncate">
                              {group.title}
                            </span>
                            <span className="text-[10px] font-bold text-charcoal-muted bg-white px-1.5 py-0.5 rounded-full border border-sand-border">
                              {group.items.length}
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-forest flex-shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-2.5 pb-2.5 pt-1 border-t border-sand-border/70 bg-white space-y-1">
                            {group.items.map((item) => {
                              const active = isNavItemActive(item);
                              return (
                                <button
                                  key={`${item.filterType}-${item.slug}`}
                                  type="button"
                                  onClick={() => handleSelectNavItem(item)}
                                  data-filter-type={item.filterType}
                                  data-filter-slug={item.slug}
                                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors ${
                                    active
                                      ? 'bg-forest text-white'
                                      : 'text-charcoal hover:bg-leaf-soft hover:text-forest'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 truncate">
                                    <ChevronRight className={`h-3 w-3 flex-shrink-0 ${active ? 'text-white' : 'text-forest/60'}`} />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  <span
                                    className={`text-[11px] px-2 py-0.5 rounded-full flex-shrink-0 ${
                                      active
                                        ? 'bg-white/20 text-white'
                                        : 'bg-sand text-charcoal-muted'
                                    }`}
                                  >
                                    {item.count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Products Grid & Sort Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <p className="text-xs sm:text-sm font-semibold text-charcoal">
            Showing <strong className="text-forest">{filteredProducts.length}</strong> products
            {isAnyFilterActive && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-3 text-xs text-brand hover:underline font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" /> Reset Filters
              </button>
            )}
          </p>

          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal-muted font-medium flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-sand-border rounded-xl px-3 py-1.5 text-xs font-semibold text-charcoal focus:outline-none focus:border-brand"
            >
              <option value="featured">Featured / Bestsellers</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid (2 per row on mobile, 3-4 per row on desktop) */}
        {filteredProducts.length > 0 ? (
          <div data-testid="products-grid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={(p) => {
                  if (onSelectProduct) {
                    onSelectProduct(p);
                  } else if (onNavigate) {
                    onNavigate('product-detail', { product: p });
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-sand-border my-8">
            <div className="w-16 h-16 rounded-full bg-sand mx-auto flex items-center justify-center text-charcoal-subtle mb-4">
              <Package className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-forest-deep">No Formulations Match Your Criteria</h3>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1 max-w-md mx-auto">
              We couldn't find any products matching your current filters. Try changing your category selection or resetting filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
