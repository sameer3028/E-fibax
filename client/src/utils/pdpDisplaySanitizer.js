import { PRODUCTS_CONCERN_LABELS } from './catalogFilterLabels';

const CONCERN_ALIAS_MAP = {
  ...PRODUCTS_CONCERN_LABELS,
  'pain-joint-care': 'Joint & Mobility Wellness',
  'digestion-gut-health': 'Digestive Wellness',
  'sugar-balance-diabetes': 'Daily Nutrition',
  'mens-health': "Men's Daily Wellness",
  'womens-health': "Women's Wellness",
  'heart-bp': 'Heart Wellness',
  'skin-care': 'Skin Care',
};

export function getNeutralConcernLabel(concernId) {
  if (!concernId) return 'Herbal Wellness';
  const slug = String(concernId).trim().toLowerCase();
  if (CONCERN_ALIAS_MAP[slug]) {
    return CONCERN_ALIAS_MAP[slug];
  }
  const readable = slug.replace(/-/g, ' ');
  if (/(diabetes|blood sugar|sugar|pain|disease|acne|piles|fever|uric|stone|liver detox)/i.test(readable)) {
    return 'Herbal Wellness';
  }
  return readable.toUpperCase();
}

export function isTopicalOrPowderProduct(product) {
  if (!product) return { isExternal: false, isPowder: false };
  const form = String(product.dosageForm || '').toLowerCase();
  const cat = String(product.categoryId || product.category || '').toLowerCase();
  const title = String(product.title || '').toLowerCase();

  const isExternal =
    form.includes('soap') ||
    form.includes('oil') ||
    form.includes('facewash') ||
    form.includes('face wash') ||
    form.includes('shampoo') ||
    cat === 'soaps' ||
    cat === 'facewash' ||
    cat === 'oils' ||
    cat === 'skincare' ||
    cat === 'personal-care' ||
    /\b(soap|facewash|face wash|shampoo|oil|rose water|gulab jal)\b/.test(title);

  const isPowder =
    !isExternal &&
    (form.includes('powder') ||
      form.includes('churna') ||
      cat === 'powders' ||
      /\b(powder|churna)\b/.test(title));

  return { isExternal, isPowder };
}

const ORAL_TEMPLATE_REGEX =
  /(as prescribed|after meals|lukewarm water|1-2 capsules|10-15\s*ml|consume twice daily|ayurvedic physician|doctor)/i;

const MEDICAL_CLAIM_REGEX =
  /(ayush approved|govt\.?\s*certified|who-gmp|nabl|zero chemicals|no heavy metals|heavy metal tested|toxin-free|zero artificial preservatives|steroids|therapeutic efficacy|clinically formulated|treat the root causes|clinical advantage|outperforms|100% pure extract|100% pure\b|detoxification|flushes toxins|cellular rejuvenation|organ rejuvenation|tissue repair|symptom relief within|2 to 3 weeks|non-habit forming|100% natural|treatment course|best results|prescribed together|synergistic health outcomes|bioavailability|bioactive potency|standardized botanical extract|accelerates cellular|cellular healing|tissue penetration|pure botanical active [ab])/i;

function normalizeVolumeWeight(rawProduct) {
  const vw = String(rawProduct?.volumeWeight || '').trim();
  const form = String(rawProduct?.dosageForm || '').toLowerCase();
  if (/\bcapsules?\b/i.test(vw) && !form.includes('capsule')) {
    const titleMatch = String(rawProduct?.title || '').match(/\b(\d+\s*(?:gm|g|ml|kg|l))\b/i);
    return titleMatch ? titleMatch[1] : '';
  }
  return vw;
}

function cleanIngredientsString(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/\b100%\s*(?:organic|pure)\s+/gi, '')
    .replace(/\b(?:100%|pure)\s+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildHerbsFromIngredients(rawIngredients) {
  const cleaned = cleanIngredientsString(rawIngredients);
  if (!cleaned || /standardized herbal extracts,\s*purified botanical decoctions/i.test(cleaned)) {
    return [];
  }
  const parts = cleaned
    .split(/[,&]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.map((name) => ({
    name,
    sanskrit: 'Key Ingredient',
    role: '',
    desc: 'Listed in the product formulation.',
  }));
}

export function sanitizeProductForPdpDisplay(rawProduct) {
  if (!rawProduct) return rawProduct;

  const { isExternal, isPowder } = isTopicalOrPowderProduct(rawProduct);
  const title = rawProduct.title || 'This Product';

  // 1. Treatment Course / Pack selector
  let treatmentCourseConfig = rawProduct.treatmentCourseConfig;
  if (treatmentCourseConfig) {
    const rawHeading = String(treatmentCourseConfig.heading || '');
    const rawRec = String(treatmentCourseConfig.recommendationText || '');
    treatmentCourseConfig = {
      ...treatmentCourseConfig,
      heading:
        !rawHeading || /treatment course/i.test(rawHeading)
          ? 'SELECT PACK OPTION:'
          : rawHeading,
      recommendationText: /course|best results|relief|cure|treat/i.test(rawRec)
        ? ''
        : rawRec,
    };
  }

  // 2. Product Introduction
  let productIntroduction = rawProduct.productIntroduction;
  if (productIntroduction) {
    const rawBadge = String(productIntroduction.badge || '');
    const rawHeading = String(productIntroduction.heading || '');
    const rawDesc = String(productIntroduction.description || '');
    const rawFeatures = Array.isArray(productIntroduction.features)
      ? productIntroduction.features
      : [];

    const cleanedFeatures = rawFeatures.map((feat, idx) => {
      const textBlob = `${feat?.title || ''} ${feat?.description || ''}`;
      if (MEDICAL_CLAIM_REGEX.test(textBlob)) {
        if (idx === 0) {
          return {
            ...feat,
            title: 'Traditional Botanical Ingredients',
            description: 'Prepared using herbs listed on the product packaging.',
          };
        }
        return {
          ...feat,
          title: 'Quality-Checked Packaging',
          description: 'Packed in sealed containers with batch and expiry details.',
        };
      }
      return feat;
    });

    productIntroduction = {
      ...productIntroduction,
      badge:
        !rawBadge || MEDICAL_CLAIM_REGEX.test(rawBadge)
          ? 'Botanical Formulation'
          : rawBadge,
      heading: !rawHeading
        ? `About ${title}`
        : rawHeading
            .replace(/^Therapeutic Efficacy of\s+/i, 'About ')
            .replace(/^Restorative Power of\s+/i, 'About '),
      description:
        !rawDesc || MEDICAL_CLAIM_REGEX.test(rawDesc)
          ? 'Formulated with selected herbal ingredients. Refer to the product label for complete composition and storage details.'
          : rawDesc,
      features: cleanedFeatures,
    };
  }

  // 3. Usage Instructions — eliminate oral dosage from soaps, shampoo, facewash, oils, powders
  //    and strip "prescribed" / "Detoxification" / "Cellular Rejuvenation" progression timelines.
  let usageInstructions = rawProduct.usageInstructions;
  if (usageInstructions) {
    const rawBadge = String(usageInstructions.badge || '');
    const rawHeading = String(usageInstructions.heading || '');
    const rawDesc = String(usageInstructions.description || '');
    const rawSteps = Array.isArray(usageInstructions.steps)
      ? usageInstructions.steps
      : [];

    let cleanedSteps = rawSteps;
    if (isExternal) {
      cleanedSteps = [
        {
          stepNumber: 1,
          title: 'Step 1: Label Check',
          description: 'Read the product label carefully before application.',
        },
        {
          stepNumber: 2,
          title: 'Step 2: External Use',
          description:
            'For external use only. Apply gently and follow the directions printed on the pack.',
        },
      ];
    } else if (isPowder) {
      cleanedSteps = [
        {
          stepNumber: 1,
          title: 'Step 1: Label Check',
          description: 'Refer to the product packaging for serving guidance.',
        },
        {
          stepNumber: 2,
          title: 'Step 2: Storage',
          description:
            'Keep the container tightly closed in a cool, dry place away from direct sunlight.',
        },
      ];
    } else {
      cleanedSteps = rawSteps.map((step, idx) => {
        const stepBlob = `${step?.title || ''} ${step?.description || ''}`;
        if (ORAL_TEMPLATE_REGEX.test(stepBlob)) {
          if (idx === 0) {
            return {
              ...step,
              title: 'Step 1: Preparation',
              description: 'Read the usage instructions printed on the product label.',
            };
          }
          return {
            ...step,
            title: 'Step 2: Routine Use',
            description: 'Use as directed on the label or as advised by a qualified professional.',
          };
        }
        return step;
      });
    }

    const stagesText = JSON.stringify(usageInstructions.progressionStages || []);
    const hasRiskyProgression =
      MEDICAL_CLAIM_REGEX.test(usageInstructions.progressionHeading || '') ||
      MEDICAL_CLAIM_REGEX.test(stagesText) ||
      isExternal ||
      isPowder;

    usageInstructions = {
      ...usageInstructions,
      badge:
        !rawBadge || /administration protocol/i.test(rawBadge)
          ? isExternal
            ? 'Application Guide'
            : 'Usage Information'
          : rawBadge,
      heading:
        !rawHeading || /for best results|daily routine/i.test(rawHeading)
          ? isExternal
            ? 'Directions for External Use'
            : 'Directions & Storage'
          : rawHeading,
      description:
        !rawDesc || /holistic absorption|balance/i.test(rawDesc)
          ? 'Please follow the instructions and precautions printed on the product packaging.'
          : rawDesc,
      steps: cleanedSteps,
      showProgression: hasRiskyProgression ? false : usageInstructions.showProgression,
      progressionStages: hasRiskyProgression ? [] : usageInstructions.progressionStages,
    };
  }

  // 4. Comparison Table -> Neutral Product Highlights
  let comparisonTable = rawProduct.comparisonTable;
  if (comparisonTable) {
    const rawRows = Array.isArray(comparisonTable.rows) ? comparisonTable.rows : [];
    const hasRiskyRows =
      MEDICAL_CLAIM_REGEX.test(comparisonTable.badge || '') ||
      MEDICAL_CLAIM_REGEX.test(comparisonTable.heading || '') ||
      rawRows.some((r) =>
        MEDICAL_CLAIM_REGEX.test(`${r?.feature || ''} ${r?.fibax || ''} ${r?.competitor || ''}`)
      );

    if (hasRiskyRows) {
      comparisonTable = {
        ...comparisonTable,
        badge: 'Product Overview',
        heading: `Key Details of ${title}`,
        description: 'Factual product and packaging overview.',
        competitorHeader: 'Standard Reference',
        rows: [
          {
            feature: 'Formulation Type',
            fibax: `${rawProduct.dosageForm || 'Herbal'} Preparation`,
            competitor: 'Varies by product',
          },
          {
            feature: 'Packaging & Dispatch',
            fibax: 'Sealed Pack via Tracked Delivery',
            competitor: 'Varies by seller',
          },
        ],
      };
    }
  }

  // 5. FAQs Config
  let faqsConfig = rawProduct.faqsConfig;
  if (faqsConfig && Array.isArray(faqsConfig.items)) {
    const cleanedItems = faqsConfig.items.map((item, idx) => {
      const blob = `${item?.q || ''} ${item?.a || ''}`;
      if (MEDICAL_CLAIM_REGEX.test(blob) || ORAL_TEMPLATE_REGEX.test(blob)) {
        if (idx === 0) {
          return {
            q: `How should I use ${title}?`,
            a: isExternal
              ? 'For external use only. Follow the application directions printed on the product packaging.'
              : 'Follow the usage directions printed on the product packaging or consult a qualified healthcare professional.',
          };
        }
        return {
          q: 'What precautions should be kept in mind?',
          a: 'Store in a cool, dry place out of reach of children. Consult a qualified professional if pregnant, nursing, or taking medication.',
        };
      }
      return item;
    });

    faqsConfig = {
      ...faqsConfig,
      description: /indications|regimen/i.test(faqsConfig.description || '')
        ? 'General product and ordering information.'
        : faqsConfig.description,
      items: cleanedItems,
    };
  }

  // 5b. Botanical Ingredients — replace seeded placeholder/medical claims, preserving genuine herbs
  const genuineIngredientHerbs = buildHerbsFromIngredients(rawProduct.ingredients);
  let botanicalIngredients = rawProduct.botanicalIngredients;
  if (botanicalIngredients && Array.isArray(botanicalIngredients.herbs)) {
    const allDummyPlaceholders =
      botanicalIngredients.herbs.length > 0 &&
      botanicalIngredients.herbs.every((h) => /pure botanical active [ab]/i.test(String(h?.name || '')));
    if (allDummyPlaceholders) {
      botanicalIngredients =
        genuineIngredientHerbs.length > 0
          ? {
              ...botanicalIngredients,
              enabled: true,
              badge: 'Key Ingredients',
              heading: 'Formulation Ingredients',
              description: 'Botanical ingredients listed on the product packaging.',
              herbs: genuineIngredientHerbs,
            }
          : {
              ...botanicalIngredients,
              enabled: false,
              herbs: [],
            };
    } else {
      botanicalIngredients = {
        ...botanicalIngredients,
        herbs: botanicalIngredients.herbs.map((h) => {
          const blob = `${h?.name || ''} ${h?.role || ''} ${h?.desc || ''}`;
          if (MEDICAL_CLAIM_REGEX.test(blob)) {
            return {
              ...h,
              desc: 'Traditional botanical ingredient listed on product packaging.',
            };
          }
          return h;
        }),
      };
    }
  }

  // 6. Sanitize keyBenefits & dosage metadata fields as defense-in-depth
  const keyBenefits = Array.isArray(rawProduct.keyBenefits)
    ? rawProduct.keyBenefits.map((b) =>
        typeof b === 'string' && MEDICAL_CLAIM_REGEX.test(b)
          ? 'Formulated with traditional botanical ingredients'
          : b
      )
    : rawProduct.keyBenefits;

  let dosage = rawProduct.dosage;
  if (typeof dosage === 'string' && (isExternal || isPowder || ORAL_TEMPLATE_REGEX.test(dosage))) {
    dosage = isExternal
      ? 'For external use only. Follow the directions printed on the packaging.'
      : 'Use as directed on the product packaging.';
  }

  return {
    ...rawProduct,
    ingredients: cleanIngredientsString(rawProduct.ingredients) || rawProduct.ingredients,
    volumeWeight: normalizeVolumeWeight(rawProduct),
    treatmentCourseConfig,
    productIntroduction,
    botanicalIngredients,
    usageInstructions,
    comparisonTable,
    faqsConfig,
    keyBenefits,
    dosage,
  };
}
