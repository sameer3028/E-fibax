export const APLUS_MODULE_DEFINITIONS = [
  {
    type: 'hero_banner',
    label: 'Hero Banner',
    description: 'Full-width desktop & mobile lifestyle hero visual with headline bar.',
  },
  {
    type: 'image_with_text',
    label: 'Image with Text',
    description: 'Split showcase with product photo (left or right) and structured intro copy.',
  },
  {
    type: 'full_width_image',
    label: 'Full-width Image',
    description: 'Edge-to-edge wide photographic showcase with desktop & mobile assets.',
  },
  {
    type: 'three_column_features',
    label: 'Three-column Feature Cards',
    description: 'Three factual feature cards with icons and concise descriptions.',
  },
  {
    type: 'ingredient_grid',
    label: 'Ingredient Grid',
    description: 'Visual botanical ingredient grid with optional showcase header image.',
  },
  {
    type: 'product_gallery',
    label: 'Product Gallery',
    description: 'Packaging, bottle, and carton multi-image gallery with captions.',
  },
  {
    type: 'product_information',
    label: 'Product Information',
    description: 'Dedicated factual Important Information panel (ingredients, directions, storage, safety).',
  },
];

export const APLUS_ICON_OPTIONS = [
  { value: 'leaf', label: 'Botanical Leaf' },
  { value: 'package', label: 'Pack / Bottle' },
  { value: 'shield', label: 'Label / Safety' },
  { value: 'sparkles', label: 'Highlight' },
  { value: 'check', label: 'Verified Check' },
  { value: 'droplet', label: 'Liquid / Extract' },
  { value: 'scale', label: 'Measurement / Pack' },
  { value: 'info', label: 'Information' },
];

export function getAplusModuleLabel(type) {
  return APLUS_MODULE_DEFINITIONS.find((d) => d.type === type)?.label || type;
}

export function createDefaultAplusModule(type = 'image_with_text', order = 1) {
  const id = `mod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const base = {
    id,
    type,
    order,
    enabled: true,
    status: 'published',
    badge: '',
    heading: '',
    subheading: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    altText: '',
    imagePosition: 'right',
    highlights: [],
    cards: [],
    infoRows: [],
  };

  switch (type) {
    case 'hero_banner':
      return {
        ...base,
        badge: 'FIBAX AYURVEDA',
        heading: 'Herbal Formulation Showcase',
        subheading: 'Verified Pack & Botanical Presentation',
        description: 'Traditional Ayurvedic formulation packaged with clear label details.',
        highlights: ['Sealed Pack', 'Label Directions Printed on Pack'],
      };
    case 'image_with_text':
      return {
        ...base,
        badge: 'Product Introduction',
        heading: 'Formulation Overview',
        subheading: 'Format & Packaging Summary',
        description: 'Prepared with listed herbal ingredients and packed in protective retail packaging.',
        imagePosition: 'right',
        highlights: ['Traditional Botanicals', 'Clear Ingredient Disclosure'],
      };
    case 'full_width_image':
      return {
        ...base,
        badge: 'Visual Showcase',
        heading: 'Packaging & Botanical Presentation',
        subheading: 'Original Bottle & Carton Artwork',
      };
    case 'three_column_features':
      return {
        ...base,
        badge: 'Product Features',
        heading: 'Key Factual Characteristics',
        subheading: 'Pack & formulation highlights',
        cards: [
          {
            title: 'Traditional Formula',
            subtitle: 'Herbal Blend',
            description: 'Crafted using botanicals printed on the product label.',
            image: '',
            altText: '',
            icon: 'leaf',
          },
          {
            title: 'Protective Packaging',
            subtitle: 'Sealed Container',
            description: 'Supplied in a sealed container with clearly marked MRP and batch details.',
            image: '',
            altText: '',
            icon: 'package',
          },
          {
            title: 'Transparent Labelling',
            subtitle: 'Directions & Cautions',
            description: 'Includes composition, storage instructions, and usage guidance on pack.',
            image: '',
            altText: '',
            icon: 'shield',
          },
        ],
      };
    case 'ingredient_grid':
      return {
        ...base,
        badge: 'Ingredients & Formulation',
        heading: 'Key Label Ingredients',
        subheading: 'Verified botanicals from the product composition',
        description: 'Refer to the outer pack label for full ingredient composition details.',
        cards: [
          {
            title: 'Botanical Herb',
            subtitle: 'Label Listed Component',
            description: 'Classical botanical ingredient listed on the packaging composition panel.',
            image: '',
            altText: 'Botanical ingredient card',
            icon: 'leaf',
          },
        ],
      };
    case 'product_gallery':
      return {
        ...base,
        badge: 'Packaging Gallery',
        heading: 'Bottle & Outer Carton Details',
        subheading: 'Inspect packaging format and presentation',
        cards: [
          {
            title: 'Primary Packaging',
            subtitle: 'Front View',
            description: 'Original product container with printed consumer details.',
            image: '',
            altText: 'Product packaging image',
            icon: 'package',
          },
        ],
      };
    case 'product_information':
      return {
        ...base,
        badge: 'Important Information',
        heading: 'Important Information',
        subheading: 'Ingredients, label directions, storage, and safety precautions',
        description: 'Read the printed carton and label instructions carefully before use.',
        infoRows: [
          { label: 'Formulation Ingredients', value: 'Refer to the composition panel printed on the product pack.' },
          { label: 'Directions for Use', value: 'Follow the usage instructions printed on the label or consult a qualified healthcare professional.' },
          { label: 'Storage Instructions', value: 'Store in a cool, dry place away from direct sunlight.' },
          { label: 'Safety & Caution', value: 'Keep out of reach of children. Consult a qualified professional if pregnant, nursing, or on medication.' },
        ],
      };
    default:
      return base;
  }
}
