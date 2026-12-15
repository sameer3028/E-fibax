// Default A+ Content definitions for selected products.
// Kept in code so production database JSON files (server/data/*.json) remain
// completely untouched unless an admin explicitly saves customizations.

export const ALLOWED_APLUS_MODULE_TYPES = [
  'hero_banner',
  'image_with_text',
  'full_width_image',
  'three_column_features',
  'ingredient_grid',
  'product_gallery',
  'product_information'
];

export const MULTIVITAMIN_PRODUCT_ID = '3430';

export function buildDefaultMultivitaminAplusEntry() {
  const now = '2026-12-15T00:00:00.000Z';
  const modules = [
    {
      id: 'mod_mv_hero',
      type: 'hero_banner',
      order: 1,
      enabled: true,
      status: 'draft',
      badge: 'FIBAX AYURVEDA',
      heading: 'Fibax Multivitamin Herbal Syrup',
      subheading: '500 ml • Traditional Polyherbal Liquid Formulation',
      description: 'Prepared with classical herbs in an amber sealed bottle, crafted for everyday wellness routines.',
      desktopImage: '/uploads/aplus-mv-hero-desktop.jpg',
      mobileImage: '/uploads/aplus-mv-hero-mobile.jpg',
      altText: 'Fibax Multivitamin Herbal Syrup 500ml amber bottle and red-and-white carton',
      imagePosition: 'right',
      highlights: ['Net Volume: 500 ml', 'Sealed Bottle & Outer Carton', 'Ayurvedic Herbal Syrup'],
      cards: [],
      infoRows: []
    },
    {
      id: 'mod_mv_intro',
      type: 'image_with_text',
      order: 2,
      enabled: true,
      status: 'published',
      badge: 'Product Introduction',
      heading: 'Traditional Botanical Syrup in a 500 ml Amber Pack',
      subheading: 'Liquid Oral Format • Flavoured Syrupy Base',
      description:
        'Fibax Multivitamin Syrup combines classical botanicals printed on the product carton, including Amla, Ashwagandha, Shatavari, Tulsi, Giloy, Draksha, and Triphala, in an easy-to-measure liquid syrup format.',
      desktopImage: '/uploads/multivitamin.png',
      mobileImage: '/uploads/multivitamin.png',
      altText: 'Original Fibax Multivitamin Syrup 500ml bottle and carton packaging',
      imagePosition: 'right',
      highlights: [
        'Format: Herbal & Ayurvedic Liquid Syrup',
        'Pack Size: 500 ml Amber Bottle with Box Carton',
        'Complete Ingredient & Caution Details Printed on Pack'
      ],
      cards: [],
      infoRows: []
    },
    {
      id: 'mod_mv_ingredients',
      type: 'ingredient_grid',
      order: 3,
      enabled: true,
      status: 'published',
      badge: 'Ingredients & Formulation',
      heading: 'Key Botanicals Printed on the Formulation Label',
      subheading: 'Authentic herbs from the side-panel carton composition',
      description:
        'Each 10 ml base incorporates botanical extracts listed on the product carton without synthetic dye claims. Refer to the physical outer carton for full label declarations.',
      desktopImage: '/uploads/aplus-mv-botanical-showcase.jpg',
      mobileImage: '/uploads/aplus-mv-botanical-showcase.jpg',
      altText: 'Fibax Multivitamin Syrup displayed alongside fresh Amla, Ashwagandha roots, and Tulsi leaves',
      imagePosition: 'left',
      highlights: [],
      cards: [
        {
          title: 'Amla (Amalaki)',
          subtitle: 'Emblica officinalis • Fruit',
          description: 'Classical Indian gooseberry listed among primary fruit extracts on the formulation label.',
          image: '',
          altText: 'Amla fruit botanical card',
          icon: 'leaf'
        },
        {
          title: 'Ashwagandha',
          subtitle: 'Withania somnifera • Root',
          description: 'Traditional root botanical documented on the carton composition list.',
          image: '',
          altText: 'Ashwagandha root botanical card',
          icon: 'leaf'
        },
        {
          title: 'Shatavari',
          subtitle: 'Asparagus racemosus • Root',
          description: 'Classical Ayurvedic root extract included in the polyherbal decoction.',
          image: '',
          altText: 'Shatavari root botanical card',
          icon: 'leaf'
        },
        {
          title: 'Tulsi & Giloy',
          subtitle: 'Ocimum sanctum & Tinospora cordifolia',
          description: 'Widely recognized traditional herbs listed on the side panel composition.',
          image: '',
          altText: 'Tulsi and Giloy botanical card',
          icon: 'leaf'
        },
        {
          title: 'Brahmi & Shankhpushpi',
          subtitle: 'Mandukparni & Whole-Plant Extracts',
          description: 'Traditional herbal extracts combined within the flavoured syrupy base.',
          image: '',
          altText: 'Brahmi and Shankhpushpi botanical card',
          icon: 'leaf'
        },
        {
          title: 'Triphala & Botanical Seeds',
          subtitle: 'Haritaki, Vibhitaki, Saunf & Kala Jeera',
          description: 'Classical three-fruit blend accompanied by aromatic seed extracts.',
          image: '',
          altText: 'Triphala and culinary seeds botanical card',
          icon: 'leaf'
        }
      ],
      infoRows: []
    },
    {
      id: 'mod_mv_features',
      type: 'three_column_features',
      order: 4,
      enabled: true,
      status: 'published',
      badge: 'Product Characteristics',
      heading: 'Factual Highlights & Packaging Craft',
      subheading: 'Clear product attributes verified against original packaging',
      description: 'Every 500 ml bottle is sealed and dispatched in a protective printed carton with clear consumer details.',
      desktopImage: '',
      mobileImage: '',
      altText: '',
      imagePosition: 'left',
      highlights: [],
      cards: [
        {
          title: 'Polyherbal Syrup Format',
          subtitle: 'Liquid Botanical Base',
          description: 'Combines traditional herbal extracts printed on the label in a convenient flavoured syrupy base.',
          image: '',
          altText: '',
          icon: 'leaf'
        },
        {
          title: '500 ml Amber Bottle Pack',
          subtitle: 'Sealed Carton Presentation',
          description: 'Packed in an amber-tinted 500 ml bottle with a gold cap and box carton bearing batch and expiry stamps.',
          image: '',
          altText: '',
          icon: 'package'
        },
        {
          title: 'Clear Label Disclosures',
          subtitle: 'Composition & Cautions',
          description: 'Full formulation components, storage precautions, and label directions are printed on the outer box.',
          image: '',
          altText: '',
          icon: 'shield'
        }
      ],
      infoRows: []
    },
    {
      id: 'mod_mv_gallery',
      type: 'product_gallery',
      order: 5,
      enabled: true,
      status: 'published',
      badge: 'Packaging & Product Details',
      heading: 'Authentic Bottle, Carton & Pack Overview',
      subheading: 'Verified 500 ml presentation',
      description: 'Inspect the original Fibax Multivitamin Syrup packaging alongside fresh representative botanicals.',
      desktopImage: '',
      mobileImage: '',
      altText: '',
      imagePosition: 'left',
      highlights: [],
      cards: [
        {
          title: '500 ml Bottle & Outer Carton',
          subtitle: 'Original Packaging',
          description: 'Amber 500 ml liquid bottle paired with the red-and-white Fibax Ayurveda outer carton.',
          image: '/uploads/multivitamin.png',
          altText: 'Fibax Multivitamin Syrup 500ml bottle and carton',
          icon: 'package'
        },
        {
          title: 'Botanical Composition Context',
          subtitle: 'Label-Listed Herbs',
          description: 'Presented with representative herbs named on the carton, including Amla, Ashwagandha, and Tulsi.',
          image: '/uploads/aplus-mv-botanical-showcase.jpg',
          altText: 'Fibax Multivitamin Syrup bottle with Amla, Ashwagandha, and Tulsi',
          icon: 'leaf'
        }
      ],
      infoRows: []
    },
    {
      id: 'mod_mv_info',
      type: 'product_information',
      order: 6,
      enabled: true,
      status: 'published',
      badge: 'Important Information',
      heading: 'Important Information',
      subheading: 'Ingredients, label directions, storage, and safety guidance',
      description:
        'Please read all information printed on the physical product packaging before use. This factual panel is kept distinct from visual marketing modules.',
      desktopImage: '',
      mobileImage: '',
      altText: '',
      imagePosition: 'left',
      highlights: [],
      cards: [],
      infoRows: [
        {
          label: 'Product Name & Pack Size',
          value: 'Fibax Multivitamin Syrup • 500 ml (Amber Bottle & Outer Carton) • SKU: FBX-AYURVEDI-3430'
        },
        {
          label: 'Formulation Ingredients (Per Carton Label)',
          value:
            'Extracts of Gojiri, Amla, Mango, Draksha, Ashwagandha, Shatavari, Tulsi, Giloy, Punarnava, Shankhpushpi, Brahmi, Vidarikand, Shilajeet Purified, Gokshura, Kaunchbeej, Jatamansi, Mandukparni, Bhringraj, Saunf, Guggulu, Pipalimool, Haritaki, Vibhitaki, Amalaki, Kala Jeera, Loh Bhasma, Kukkutanda Twak Bhasma, Excipients q.s., Flavoured syrupy base q.s. (Refer to carton side panel for exact mg per 10 ml).'
        },
        {
          label: 'Directions for Use',
          value:
            'Shake well before use. Follow the directions printed on the product carton and bottle label, or use as advised by a qualified healthcare professional.'
        },
        {
          label: 'Storage Instructions',
          value:
            'Store in a cool, dry place away from direct sunlight. Keep the cap tightly closed after use.'
        },
        {
          label: 'Safety Information & Warnings',
          value:
            'Keep out of reach of children. Do not exceed recommended label directions. Pregnant or lactating women and individuals under medical care should consult a qualified professional prior to use. Printed carton statement: This product is not intended to diagnose, treat, cure, or prevent any disease.'
        }
      ]
    }
  ];

  return {
    productId: MULTIVITAMIN_PRODUCT_ID,
    enabled: false,
    status: 'draft',
    publishedVersion: 0,
    draftModules: modules.map((m) => structuredClone({ ...m, status: 'published' })),
    publishedModules: [],
    publishedAt: null,
    updatedAt: now
  };
}
