import { CATEGORIES } from '../data/categories';
import { CONCERNS } from '../data/concerns';
import {
  isProductInCategory,
  isProductInConcern,
  isProductInCollection
} from './categoryUtils';

// Compliant display labels aligned across Products Shop by Category & Navbar dropdown
export const PRODUCTS_FORMAT_LABELS = {
  all: 'Shop All Products',
  combos: 'Combos & Value Packs',
  syrups: 'Ayurvedic Syrups',
  capsules: 'Capsules & Tablets',
  juices: 'Herbal Juices',
  powders: 'Herbal Powders',
  oils: 'Herbal Oils',
  malt: 'Herbal Malt',
  skincare: 'Skin Care',
  facewash: 'Face Wash',
  soaps: 'Handmade Soaps',
};

export const PRODUCTS_CONCERN_LABELS = {
  'joint-pain-relief': 'Joint & Mobility Wellness',
  'digestive-gut-health': 'Digestive Wellness',
  'liver-care-detox': 'Liver Wellness',
  'kidney-urinary-care': 'Herbal Wellness',
  'diabetes-blood-sugar': 'Daily Nutrition',
  'immunity-vitality': 'General Wellness',
  'mens-wellness-stamina': "Men's Daily Wellness",
  'womens-wellness': "Women's Wellness",
  'cardiac-blood-pressure': 'Heart Wellness',
  'skin-personal-care': 'Skin Care',
  'hair-care': 'Hair Care',
  'skin-glow-acne': 'Skin & Glow Care',
};

export const PRODUCTS_COLLECTION_LABELS = {
  bestsellers: 'Best Sellers',
  'new-arrivals': 'New Arrivals',
  featured: 'Featured Products',
};

export function getProductsFormatLabel(cat) {
  if (!cat) return '';
  const key = cat.slug || cat.id;
  return PRODUCTS_FORMAT_LABELS[key] || cat.name || '';
}

export function getProductsConcernLabel(concern) {
  if (!concern) return '';
  const key = concern.slug || concern.id;
  return PRODUCTS_CONCERN_LABELS[key] || concern.name || '';
}

export function getActiveFilterLabel({ category = 'all', concern = 'all', collection = 'all' }) {
  const parts = [];
  if (category && category !== 'all') {
    const foundCat = CATEGORIES.find((c) => c.slug === category);
    parts.push(PRODUCTS_FORMAT_LABELS[category] || foundCat?.name || category);
  }
  if (concern && concern !== 'all') {
    const foundCon = CONCERNS.find((c) => c.slug === concern);
    parts.push(PRODUCTS_CONCERN_LABELS[concern] || foundCon?.name || concern);
  }
  if (collection && collection !== 'all') {
    parts.push(PRODUCTS_COLLECTION_LABELS[collection] || collection);
  }
  return parts.join(' • ');
}

/**
 * Dynamically builds the 4-column "Shop by Category" navigation from live products,
 * CATEGORIES, and CONCERNS. Only links with >= 1 active matching product are returned.
 */
export function buildShopByCategoryGroups(products = []) {
  const countMatches = (item) => {
    if (item.filterType === 'category') {
      return products.filter((p) => isProductInCategory(p, item.slug)).length;
    }
    if (item.filterType === 'concern') {
      return products.filter((p) => isProductInConcern(p, item.slug)).length;
    }
    if (item.filterType === 'collection') {
      return products.filter((p) => isProductInCollection(p, item.slug)).length;
    }
    return 0;
  };

  // Column 1: Herbal & Ayurvedic Products (formats from CATEGORIES + malt if added)
  const formatCandidates = [
    { filterType: 'category', slug: 'syrups', label: PRODUCTS_FORMAT_LABELS.syrups },
    { filterType: 'category', slug: 'capsules', label: PRODUCTS_FORMAT_LABELS.capsules },
    { filterType: 'category', slug: 'powders', label: PRODUCTS_FORMAT_LABELS.powders },
    { filterType: 'category', slug: 'juices', label: PRODUCTS_FORMAT_LABELS.juices },
    { filterType: 'category', slug: 'oils', label: PRODUCTS_FORMAT_LABELS.oils },
    { filterType: 'category', slug: 'malt', label: PRODUCTS_FORMAT_LABELS.malt },
  ];
  // Append any extra non-personal-care CATEGORIES defined dynamically in data/categories.js
  CATEGORIES.forEach((cat) => {
    if (cat.slug !== 'skincare' && !formatCandidates.some((c) => c.slug === cat.slug)) {
      formatCandidates.push({
        filterType: 'category',
        slug: cat.slug,
        label: getProductsFormatLabel(cat),
      });
    }
  });

  // Column 2: Health & Wellness (active wellness concerns from CONCERNS excluding skin/personal care)
  const wellnessOrder = [
    'diabetes-blood-sugar',
    'digestive-gut-health',
    'joint-pain-relief',
    'liver-care-detox',
    'cardiac-blood-pressure',
    'kidney-urinary-care',
    'mens-wellness-stamina',
    'womens-wellness',
    'immunity-vitality',
  ];
  const wellnessCandidates = wellnessOrder.map((slug) => {
    const found = CONCERNS.find((c) => c.slug === slug);
    return {
      filterType: 'concern',
      slug,
      label: PRODUCTS_CONCERN_LABELS[slug] || found?.name || slug,
    };
  });
  CONCERNS.forEach((con) => {
    if (
      con.slug !== 'skin-personal-care' &&
      !wellnessCandidates.some((w) => w.slug === con.slug)
    ) {
      wellnessCandidates.push({
        filterType: 'concern',
        slug: con.slug,
        label: getProductsConcernLabel(con),
      });
    }
  });

  // Column 3: Personal Care (actual active personal-care / skin / hair / soap / facewash items)
  const personalCareCandidates = [
    { filterType: 'category', slug: 'facewash', label: PRODUCTS_FORMAT_LABELS.facewash },
    { filterType: 'category', slug: 'soaps', label: PRODUCTS_FORMAT_LABELS.soaps },
    { filterType: 'concern', slug: 'hair-care', label: PRODUCTS_CONCERN_LABELS['hair-care'] },
    { filterType: 'concern', slug: 'skin-personal-care', label: PRODUCTS_CONCERN_LABELS['skin-personal-care'] },
    { filterType: 'category', slug: 'beauty', label: 'Beauty Products' },
  ];

  // Column 4: Special Collections
  const collectionsCandidates = [
    { filterType: 'category', slug: 'combos', label: PRODUCTS_FORMAT_LABELS.combos, accent: true },
    { filterType: 'collection', slug: 'bestsellers', label: PRODUCTS_COLLECTION_LABELS.bestsellers },
    { filterType: 'collection', slug: 'new-arrivals', label: PRODUCTS_COLLECTION_LABELS['new-arrivals'] },
    { filterType: 'collection', slug: 'featured', label: PRODUCTS_COLLECTION_LABELS.featured },
  ];

  const groups = [
    {
      id: 'herbal-products',
      title: 'Herbal & Ayurvedic Products',
      accentColor: 'forest',
      items: formatCandidates,
    },
    {
      id: 'health-wellness',
      title: 'Health & Wellness',
      accentColor: 'leaf',
      items: wellnessCandidates,
    },
    {
      id: 'personal-care',
      title: 'Personal Care',
      accentColor: 'emerald',
      items: personalCareCandidates,
    },
    {
      id: 'special-collections',
      title: 'Special Collections',
      accentColor: 'brand',
      items: collectionsCandidates,
    },
  ];

  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .map((item) => ({ ...item, count: countMatches(item) }))
        .filter((item) => item.count > 0),
    }))
    .filter((group) => group.items.length > 0);
}
