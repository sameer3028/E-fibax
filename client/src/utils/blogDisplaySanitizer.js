export const BLOG_CATEGORY_DISPLAY_MAP = {
  All: 'All',
  'Liver Detox': 'Herbal Wellness',
  'Digestion & Gut': 'Digestive Wellness',
  'Joint Care': 'Joint & Mobility Wellness',
  'Vitality & Stamina': 'Daily Vitality',
  Immunity: 'General Wellness',
  'Diabetes Care': 'Daily Nutrition',
  'Hair & Skin Care': 'Personal & Skin Care',
  'Heart Care': 'Heart Wellness',
  'Stress & Sleep': 'Rest & Lifestyle',
  'Ayurvedic Principles': 'Ayurvedic Heritage',
  'Women Health': "Women's Wellness",
};

export function getSanitizedBlogCategory(cat) {
  if (!cat) return 'Ayurvedic Heritage';
  return BLOG_CATEGORY_DISPLAY_MAP[cat] || cat;
}

export const NEUTRAL_BLOG_AUTHOR = {
  name: 'Fibax Editorial Team',
  role: 'Ayurvedic Information Desk',
  avatar: '',
};

const ARTICLE_SAFE_OVERRIDES = {
  '5-ayurvedic-herbs-to-cleanse-sluggish-liver': {
    title: '5 Classical Ayurvedic Herbs Used in Traditional Wellness Routines',
    excerpt:
      'An educational overview of Bhumi Amla, Kutki, Punarnava, Kalmegh, and Kasani and their historical use in traditional Ayurvedic texts.',
    tag: 'Botanical Heritage',
  },
  'golden-ayurvedic-rule-for-ending-chronic-acidity': {
    title: 'Ayurvedic Mealtime Habits for Everyday Digestive Comfort',
    excerpt:
      'Exploring traditional Ayurvedic perspectives on warm water, mindful meal timing, and kitchen spices in daily digestive routines.',
    tag: 'Digestive Wellness',
  },
  'ayurvedic-remedies-for-joint-pain-and-morning-stiffness': {
    title: 'Shallaki & Guggulu: Traditional Botanicals for Everyday Mobility',
    excerpt:
      'A look at how Shallaki and Guggulu are described in classical Ayurvedic wellness traditions alongside gentle daily movement.',
    tag: 'Daily Mobility',
  },
  'ashwagandha-vs-safed-musli-choosing-vitality-root': {
    title: 'Ashwagandha vs. Safed Musli: Comparing Two Classical Botanical Roots',
    excerpt:
      'Comparing the traditional botanical profiles, origins, and everyday culinary or herbal preparations of Ashwagandha and Safed Musli.',
    tag: 'Botanical Guide',
  },
  'triphala-the-ancient-remedy-for-complete-colon-cleanse': {
    title: 'Understanding Triphala: The Traditional Three-Fruit Herbal Blend',
    excerpt:
      'An educational introduction to Haritaki, Bibhitaki, and Amalaki—the three fruits combined in classical Triphala preparations.',
    tag: 'Digestive Wellness',
  },
  'pure-shilajit-resin-guide-testing-authenticity': {
    title: 'Himalayan Shilajit Resin: Quality Checks and Sourcing Basics',
    excerpt:
      'Understanding solubility checks, sourcing regions, and packaging details to look for when choosing mineral-rich resin products.',
    tag: 'Quality Guide',
  },
  'ayurvedic-approach-to-managing-type-2-blood-sugar': {
    title: 'Bitter Botanicals in Ayurveda: Karela, Jamun, Vijaysar & Gudmar',
    excerpt:
      'An overview of how bitter culinary fruits, seeds, and botanicals appear in traditional Indian dietary practices.',
    tag: 'Daily Nutrition',
  },
  'bhringraj-and-brahmi-for-stopping-hair-fall': {
    title: 'Bhringraj & Brahmi: Traditional Herbs in Ayurvedic Hair Oil Rituals',
    excerpt:
      'Learn about slow-infused herbal oils and the traditional role of Bhringraj and Brahmi in everyday scalp and hair care.',
    tag: 'Hair Care',
  },
  'understanding-your-prakriti-vata-pitta-kapha': {
    title: 'Understanding Your Prakriti: An Introduction to Vata, Pitta & Kapha',
    excerpt:
      'Explore the foundational Ayurvedic concept of the three doshas and how seasonal habits support personal balance.',
    tag: 'Ayurvedic Heritage',
  },
  'arjuna-bark-for-cardiovascular-wellness-and-bp': {
    title: 'Arjuna Bark (Terminalia arjuna): Botanical Overview in Ayurveda',
    excerpt:
      'Discover the botanical background and traditional preparation methods associated with Terminalia arjuna bark in classical texts.',
    tag: 'Botanical Guide',
  },
  'chyawanprash-master-recipe-45-himalayan-herbs': {
    title: 'Inside Traditional Chyawanprash: Classical Preparation & Ingredients',
    excerpt:
      'An educational look at how wild Amla, spices, ghee, and traditional herbs are combined in classic seasonal preparations.',
    tag: 'Traditional Recipe',
  },
  'sleep-deeply-with-shankhpushpi-and-jatamansi': {
    title: 'Evening Wind-Down Rituals with Shankhpushpi & Jatamansi',
    excerpt:
      'Exploring calm evening lifestyle habits and how Shankhpushpi and Jatamansi feature in traditional Ayurvedic rest routines.',
    tag: 'Lifestyle Habits',
  },
  'kidney-detox-and-creatinine-management-with-punarnava': {
    title: 'Gokshura & Punarnava: Traditional Herbs for Hydration & Wellness',
    excerpt:
      'An educational overview of Gokshura and Punarnava in classical Ayurvedic texts alongside everyday hydration habits.',
    tag: 'Herbal Wellness',
  },
  'kumkumadi-tailam-the-ayurvedic-face-oil-guide': {
    title: 'Kumkumadi Tailam: Exploring Traditional Saffron Facial Oil Ingredients',
    excerpt:
      'Learn about saffron, red sandalwood, and the traditional ingredients used in classic Kumkumadi facial care oils.',
    tag: 'Skin Care',
  },
  'ayurvedic-guide-to-safe-weight-loss-and-metabolism': {
    title: 'Mindful Eating and Daily Agni Habits in Traditional Ayurveda',
    excerpt:
      'A general guide to balanced meal pacing, warm beverages, and classical botanicals mentioned in traditional dietary routines.',
    tag: 'Daily Nutrition',
  },
  'respiratory-wellness-with-vasaka-and-kantakari': {
    title: 'Seasonal Herbal Traditions: Understanding Vasaka and Kantakari',
    excerpt:
      'An introduction to Vasaka and Kantakari and how soothing warm herbal infusions are prepared during seasonal changes.',
    tag: 'Seasonal Wellness',
  },
  'safed-musli-and-kaunch-beej-guide-for-men': {
    title: 'Kaunch Beej & Safed Musli: Traditional Botanical Profiles',
    excerpt:
      'Learn about Mucuna pruriens (Kaunch Beej) and Safed Musli seeds and their traditional place in herbal nutrition.',
    tag: 'Daily Vitality',
  },
  'guduchi-giloy-the-immortal-herbal-shield': {
    title: 'Giloy (Tinospora cordifolia): Why Classical Texts Call It Guduchi',
    excerpt:
      'Explore the botanical profile of Tinospora cordifolia (Giloy) and why it is a staple herb in traditional household gardens.',
    tag: 'Herbal Wellness',
  },
  'shatavari-the-queen-of-herbs-for-womens-hormones': {
    title: 'Shatavari (Asparagus racemosus): A Classical Herb for Women',
    excerpt:
      'Discover the botanical background of Shatavari root and how it is traditionally included in nourishing daily routines.',
    tag: "Women's Wellness",
  },
  'ayurvedic-morning-routine-dinacharya-guide': {
    title: 'Dinacharya: 6 Traditional Ayurvedic Morning Habits for Everyday Balance',
    excerpt:
      'From morning hydration and tongue scraping to oil pulling and mindful routines inspired by classical Dinacharya.',
    tag: 'Ayurvedic Heritage',
  },
  'ayurvedic-herbs-for-fatty-liver-grade-1-and-2': {
    title: 'Bitter Herbs in Classical Ayurveda: Traditional Tikta Botanicals',
    excerpt:
      'Understanding why bitter herbs (Tikta rasa) feature in traditional Ayurvedic seasonal eating and digestive wellness guides.',
    tag: 'Botanical Heritage',
  },
  'brahmi-and-shankhpushpi-for-memory-and-focus': {
    title: 'Study & Focus Routines with Classical Herbs Brahmi & Shankhpushpi',
    excerpt:
      'An overview of Brahmi and Shankhpushpi—two traditional botanicals often paired with calm breathing and focus habits.',
    tag: 'Lifestyle Habits',
  },
  'pure-neem-and-manjistha-blood-purification': {
    title: 'Neem & Manjistha: Traditional Botanicals in Skin Care Heritage',
    excerpt:
      'Exploring how Neem leaves and Manjistha roots have been used in traditional Indian skincare washes, packs, and routines.',
    tag: 'Skin Care',
  },
  'ortho-pain-oil-murchhana-taila-manufacturing': {
    title: 'How Traditional Murchhana Taila Herbal Oils Are Slow-Prepared',
    excerpt:
      'Step-by-step educational insight into the classical Ayurvedic method of simmering herbs in sesame oil for external massage.',
    tag: 'Traditional Craft',
  },
  'ayurvedic-digestive-teas-ccf-recipe': {
    title: 'Traditional CCF Tea: Cumin, Coriander & Fennel Infusion Recipe',
    excerpt:
      'A simple 3-spice warm herbal tea recipe using whole cumin, coriander, and fennel seeds for everyday mealtime comfort.',
    tag: 'Digestive Wellness',
  },
};

export function sanitizeBlogBodyText(raw = '') {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/Clinical Tip from Fibax Vaidyas/gi, 'Traditional Usage Note')
    .replace(/\bprescribed by Vaidyas worldwide\b/gi, 'used in traditional household recipes')
    .replace(/\bDr\.\s*Sameer Patel,\s*BAMS\b/gi, 'Fibax Editorial Team')
    .replace(/\bDr\.\s*Arvind Joshi,\s*BAMS\b/gi, 'Fibax Editorial Team')
    .replace(/\bVaidya Ananya Sharma,\s*MD\s*\(Ayu\)/gi, 'Fibax Editorial Team')
    .replace(/\bcertified BAMS vaidyas?\b/gi, 'our editorial team')
    .replace(/\bFibax Vaidyas?\b/gi, 'Fibax Editorial Team')
    .replace(/\bclinically tested\b/gi, 'traditional')
    .replace(/\bclinically proven\b/gi, 'traditionally referenced')
    .replace(/\brepairs damaged hepatocytes\b/gi, 'is widely discussed in traditional botanical texts')
    .replace(/\breversing\b/gi, 'supporting')
    .replace(/\bending painful\b/gi, 'traditionally soothing')
    .replace(/\banti-?viral and anti-?bacterial herb providing deep systemic detoxification\b/gi, 'bitter botanical featured in classical herbal texts')
    .replace(/Consume 15ml of pure cold-pressed Bhumi Amla & Kasani swaras 20 minutes before breakfast with lukewarm water for 45 consecutive days\./gi, 'Consult a qualified healthcare professional before starting any new herbal routine.');
}

export function sanitizeBlogPostForDisplay(post) {
  if (!post) return post;
  const override = ARTICLE_SAFE_OVERRIDES[post.slug];
  const cleanTitle = override?.title || sanitizeBlogBodyText(post.title || '');
  const cleanExcerpt = override?.excerpt || sanitizeBlogBodyText(post.excerpt || '');
  const cleanCategory = getSanitizedBlogCategory(post.category);
  const cleanTag = override?.tag || getSanitizedBlogCategory(post.tag) || 'Herbal Wellness';

  return {
    ...post,
    title: cleanTitle,
    excerpt: cleanExcerpt,
    category: cleanCategory,
    tag: cleanTag,
    author: NEUTRAL_BLOG_AUTHOR,
    content: sanitizeBlogBodyText(post.content || ''),
    seo: {
      ...(post.seo || {}),
      metaTitle: `${cleanTitle} | Fibax Ayurveda`,
      metaDescription: cleanExcerpt,
    },
  };
}
