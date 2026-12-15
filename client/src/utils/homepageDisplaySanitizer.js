// Homepage-only display sanitization helpers.
// Keeps underlying product database records, SKUs, categories, concerns,
// and Admin Panel data completely untouched while ensuring homepage DOM
// remains conservative and compliant with Google Ads Healthcare policies.

export const HOMEPAGE_CONCERN_NAME_MAP = {
  'joint-pain-relief': 'Joint & Mobility Care',
  'digestive-gut-health': 'Digestive & Gut Wellness',
  'liver-care-detox': 'Digestive & Liver Wellness',
  'kidney-urinary-care': 'Urinary Wellness',
  'diabetes-blood-sugar': 'Metabolic Balance',
  'immunity-vitality': 'Daily Vitality & Wellness',
  'mens-wellness-stamina': "Men's Wellness",
  'womens-wellness': "Women's Wellness",
  'cardiac-blood-pressure': 'Heart & Vitality Care',
  'skin-personal-care': 'Skin & Personal Care',
};

export const HOMEPAGE_CATEGORY_DISPLAY_MAP = {
  syrups: { name: 'Ayurvedic Syrups', sub: 'Herbal Decoctions' },
  capsules: { name: 'Capsules & Tablets', sub: 'Herbal Blends' },
  juices: { name: 'Herbal Juices', sub: 'Botanical Extracts' },
  powders: { name: 'Churna & Powders', sub: 'Traditional Herbs' },
  oils: { name: 'Herbal Oils', sub: 'Massage & Body Care' },
  skincare: { name: 'Soaps & Skincare', sub: 'Herbal Soaps & Care' },
};

const PRODUCT_TITLE_OVERRIDES = {
  'joint-conbo-pack': 'Joint Comfort Combo Pack',
  'liver-care-combo': 'Digestive & Liver Wellness Combo',
  'fibax-amla-powder': 'Fibax Amla Powder 100gm | Ayurvedic Herbal Supplement',
  'ayurvedic-multivitamin-syrup': 'Fibax Daily Multivitamin Syrup 500ml – Herbal Nutritional Support',
  'lipidobax-cholesterol-syrup': 'Lipidobax Syrup 200ml – Ayurvedic Herbal Wellness Tonic',
  'fp-enzyme-syrup': 'Fp Enzyme Syrup 200ml – Digestive Enzyme Blend for Gut Comfort',
  'bp-hype-syrup': 'BP Hype Syrup 200ml – Ayurvedic Herbal Tonic with Arjuna & Guggul',
  'nariupchar-women-syrup': "Nariupchar Women Syrup 200ml – Ayurvedic Women's Wellness Tonic",
  'livupchar-ayurvedic-liver-care-syrup-200ml': 'Livupchar Ayurvedic Herbal Syrup – 200ml',
  'immunbax-syrup-ayurvedic-immunity-platelet-support-200ml': 'Immunbax Syrup – Ayurvedic Herbal Vitality Blend 200ml',
  'fibocid-syrup-ayurvedic-antacid-digestive-enzyme-200ml': 'Fibocid Syrup – Ayurvedic Digestive Comfort Blend 200ml',
  'tus-remove-syrup-ayurvedic-cough-relief-syrup-100ml': 'Tus Remove Syrup – Ayurvedic Herbal Throat & Respiratory Syrup 100ml',
  'fevobax-ayurvedic-capsules-for-fever-and-immunity-support': 'Fevobax Ayurvedic Capsules – Herbal Seasonal Care Blend (30 Capsules)',
  'constisoal-syrup-for-constipation': 'Constisol Ayurvedic Syrup 200ml – Herbal Bowel Comfort Formula',
  'diabdic-capsules': 'Diabdic Ayurvedic Capsules – Karela & Jamun Herbal Blend (30 Capsules)',
  'platobax-syrup-for-platelet-boost-immunity': 'Platobax Ayurvedic Syrup – Papaya Leaf & Giloy Herbal Blend 200ml',
  'fibax-neem-aloevera-facewash': 'Fibax Neem & Aloevera Facewash – Herbal Gentle Cleanser 100ml',
  'fibax-triphala-juice': 'Fibax Triphala Juice – Traditional 3-Herb Blend 500ml',
  'fibax-neem-karela-jamun-juice': 'Fibax Neem Karela Jamun Juice – Traditional Botanical Blend 500ml',
  'axe-ortho-oil': 'Axe Ortho Ayurvedic Oil for Joint Comfort – 60ml',
  'axe-ortho-pain-relief-capsules': 'Axe Ortho Ayurvedic Capsules for Joint Mobility – 30 Capsules',
  'axe-ortho-syrup': 'Axe Ortho Ayurvedic Syrup for Joint Comfort – 200ml',
  'diabdic-ayurvedic-syrup': 'Diabdic Ayurvedic Syrup – Herbal Jamun & Karela Blend 300ml',
  'livupchar-capsules-for-liver-detox': 'Livupchar Ayurvedic Capsules – Herbal Botanical Blend (30 Capsules)',
  'arthobax-capsules-for-arthritis-joint-pain-relief': 'Arthobax Ayurvedic Capsules for Joint Comfort & Mobility – 30 Capsules',
  'moonkind-capsules-for-power-stamina-strength-stress-relief': 'Moonkind Ayurvedic Capsules – Ashwagandha & Shilajit Blend (30 Capsules)',
  'uriupchar-capsules-for-uric-acid-control-joint-pain-relief': 'Uriupchar Ayurvedic Capsules for Joint Comfort & Wellness – 30 Capsules',
  'stonupchar-ayurvedic-syrup': 'Stonupchar Ayurvedic Syrup – Herbal Urinary Wellness Blend 200ml',
  'fibax-ayurvedic-rose-water': 'Fibax Gulab Jal / Ayurvedic Rose Water – 100ml',
  'fibax-neem-leaf-powder': 'Fibax Neem Leaf Powder 100gm – Traditional Botanical Powder',
  'fibax-constisol-churan-powder': 'Fibax Constisol Digestive Churan 100gm – Traditional Herbal Churna',
  'piles-back-relief-capsules': 'Piles Back Ayurvedic Herbal Capsules – 30 Capsules',
  'piles-back-soothing-syrup': 'Piles Back Soothing Herbal Syrup – 200ml',
};

const PRODUCT_VOLUME_OVERRIDES = {
  'joint-conbo-pack': 'Combo Pack',
  'liver-care-combo': 'Combo Pack',
  'fibax-ashwagandha-powder': '100gm',
  'fibax-amla-powder': '100gm',
  'fibax-rose-soap': '75gm',
  'fibax-lemon-soap': '75gm',
  'fibax-neem-aloevera-soap': '75gm',
  'fibax-haldi-chandan-soap': '75gm',
  'fibax-triphala-juice': '500ml',
  'fibax-neem-karela-jamun-juice': '500ml',
  'axe-ortho-oil': '60ml',
  'axe-ortho-syrup': '200ml',
  'fp-enzyme-syrup': '200ml',
  'bp-hype-syrup': '200ml',
  'lipidobax-cholesterol-syrup': '200ml',
  'nariupchar-women-syrup': '200ml',
  'fibocid-syrup-ayurvedic-antacid-digestive-enzyme-200ml': '200ml',
  'constisoal-syrup-for-constipation': '200ml',
  'platobax-syrup-for-platelet-boost-immunity': '200ml',
  'diabdic-ayurvedic-syrup': '300ml',
  'stonupchar-ayurvedic-syrup': '200ml',
  'livupchar-capsules-for-liver-detox': '30 Capsules',
};

export function getSanitizedConcernName(concern) {
  if (!concern) return '';
  return HOMEPAGE_CONCERN_NAME_MAP[concern.slug] || HOMEPAGE_CONCERN_NAME_MAP[concern.id] || concern.name || '';
}

export function getSanitizedCategoryDisplay(cat) {
  if (!cat) return { name: '', sub: '' };
  const mapped = HOMEPAGE_CATEGORY_DISPLAY_MAP[cat.id] || HOMEPAGE_CATEGORY_DISPLAY_MAP[cat.slug];
  return {
    name: mapped?.name || cat.name,
    sub: mapped?.sub || 'Traditional Formulations',
  };
}

export function getSanitizedProductDisplay(product) {
  if (!product) return { title: '', shortDesc: '', volumeWeight: '', dosageForm: '' };
  const slug = product.slug || '';
  const title = PRODUCT_TITLE_OVERRIDES[slug] || product.title || '';
  const dosageForm = product.dosageForm || '';
  let volumeWeight = PRODUCT_VOLUME_OVERRIDES[slug] || product.volumeWeight || '';
  if (/30\s*capsules/i.test(volumeWeight) && !/capsule/i.test(dosageForm)) {
    const match = (product.title || '').match(/\b(\d+\s*(?:ml|gm|g|tablets?))\b/i);
    volumeWeight = match ? match[1] : '';
  }
  const shortDesc = product.isCombo || product.categoryId === 'combos'
    ? 'Multi-product Ayurvedic value bundle.'
    : 'Traditional Ayurvedic formulation crafted with botanical ingredients.';

  return { title, shortDesc, volumeWeight, dosageForm };
}

export const HOMEPAGE_BANNER_OVERRIDES = {
  banner_multivitamin: {
    title: 'Daily Nutritional Multivitamin Syrup 500ml',
    subtitle: 'Complete Daily Nutrition with Ayurvedic Herbs',
    badge: 'FEATURED',
    chipLabel: 'Daily Multivitamin',
    mobileImage: '/banners/banner-multivitamin-mobile.png',
    alt: 'Fibax Ayurveda Multivitamin Daily Nutritional Syrup 500ml Banner',
  },
  banner_axe_ortho: {
    title: 'Axe Ortho+ Herbal Care Range',
    subtitle: 'Available in Syrup (200ml), Oil (60ml) & Capsules',
    badge: 'COMBO CARE',
    chipLabel: 'Axe Ortho+ Range',
    mobileImage: '/banners/banner-axe-ortho-mobile.png',
    alt: 'Fibax Ayurveda Axe Ortho Oil Syrup Capsules Banner',
  },
  banner_triphala: {
    title: 'Triphala Kashayam 500ml',
    subtitle: 'Traditional Three-Fruit Formulation',
    badge: 'HERBAL BLEND',
    chipLabel: 'Triphala Kashayam',
    mobileImage: '/banners/banner-triphala-mobile.png',
    alt: 'Fibax Ayurveda Triphala Kashayam 500ml Banner',
  },
};

export function sanitizeHomepageBanner(slide) {
  if (!slide) return slide;
  const override = HOMEPAGE_BANNER_OVERRIDES[slide.id];
  if (!override) return slide;
  return {
    ...slide,
    title: override.title,
    heading: override.title,
    subtitle: override.subtitle,
    description: override.subtitle,
    badge: override.badge,
    chipLabel: override.chipLabel,
    mobileImage: override.mobileImage || slide.mobileImage || '',
    alt: override.alt,
    altText: override.alt,
  };
}

export const HOMEPAGE_BLOG_OVERRIDES = {
  '5-ayurvedic-herbs-to-cleanse-sluggish-liver': {
    title: '5 Classical Ayurvedic Herbs Used in Traditional Wellness Routines',
    excerpt: 'An overview of Bhumi Amla, Punarnava, and Kutki and their traditional roles in Ayurvedic digestive and dietary practices.',
    tag: 'Herbal Wellness',
  },
  'golden-ayurvedic-rule-for-ending-chronic-acidity': {
    title: 'Ayurvedic Mealtime Habits for Everyday Digestive Comfort',
    excerpt: 'Understanding traditional Ayurvedic guidance on warm water, mindful eating, and culinary spices for daily digestive balance.',
    tag: 'Digestive Wellness',
  },
  'ayurvedic-remedies-for-joint-pain-and-morning-stiffness': {
    title: 'Shallaki & Guggulu: Traditional Botanicals for Joint Mobility',
    excerpt: 'Exploring how classical Ayurvedic herbs and gentle daily movement practices are traditionally used to support flexibility.',
    tag: 'Joint Care',
  },
  'ashwagandha-vs-safed-musli-choosing-vitality-root': {
    title: 'Ashwagandha vs. Safed Musli: Choosing the Right Vitality Root for Energy',
    excerpt: 'Comparing two classical Rasayana roots—Ashwagandha and Safed Musli—their traditional properties, preparation, and daily usage.',
    tag: 'Vitality',
  },
};

export function sanitizeHomepageBlog(post, idx) {
  if (!post || idx >= 4) return post;
  const override = HOMEPAGE_BLOG_OVERRIDES[post.slug];
  if (!override) return post;
  return {
    ...post,
    title: override.title,
    excerpt: override.excerpt,
    tag: override.tag,
  };
}
