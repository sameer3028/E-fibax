/**
 * Utility functions for product category, wellness concern, and special collection
 * mapping and filtering across the entire application.
 *
 * SINGLE SOURCE OF TRUTH:
 * Uses ONLY metadata assigned to a product in the Admin Portal / product database
 * (p.categoryId, p.category, p.categoryIds, p.categories, p.dosageForm, p.concernId,
 * p.concerns, p.isCombo, p.isBestseller, p.isFeatured, p.isNew).
 */

export function isProductInCategory(product, targetCategory) {
  if (!targetCategory || targetCategory === 'all') return true;
  if (!product) return false;

  const target = String(targetCategory).trim().toLowerCase();

  // 1. If target category is 'combos' or 'combo'
  if (target === 'combos' || target === 'combo') {
    return Boolean(
      product.isCombo === true ||
      product.categoryId === 'combos' ||
      product.category === 'combos' ||
      (Array.isArray(product.categoryIds) && product.categoryIds.includes('combos')) ||
      (Array.isArray(product.categories) && product.categories.includes('combos'))
    );
  }

  // 2. If target is a specific format/sub-type, exclude explicit Combo products
  const isComboProduct = Boolean(
    product.isCombo === true ||
    product.categoryId === 'combos' ||
    product.category === 'combos' ||
    (Array.isArray(product.categoryIds) && product.categoryIds.includes('combos')) ||
    (Array.isArray(product.categories) && product.categories.includes('combos'))
  );
  if (isComboProduct) {
    return false;
  }

  // 3. Get saved categories & Admin dosageForm metadata from product object
  const pCatId = product.categoryId ? String(product.categoryId).trim().toLowerCase() : '';
  const pCat = product.category ? String(product.category).trim().toLowerCase() : '';
  const pForm = String(product.dosageForm || product.form || '').trim().toLowerCase();

  // Specific Personal Care sub-types driven by Admin categoryId / dosageForm
  if (target === 'facewash') {
    return pCatId === 'facewash' || pCat === 'facewash' || pForm === 'facewash' || pForm === 'face wash';
  }
  if (target === 'soaps' || target === 'soap') {
    return pCatId === 'soaps' || pCatId === 'soap' || pCat === 'soaps' || pCat === 'soap' || pForm === 'soap';
  }
  if (target === 'malt') {
    return pCatId === 'malt' || pCat === 'malt' || /\bmalt\b/.test(pForm);
  }

  // Direct match against primary saved category fields
  if (pCatId === target || pCat === target) return true;

  // Handle aliases (e.g., skincare / personal-care)
  if (
    (target === 'skincare' || target === 'personal-care') &&
    (pCatId === 'skincare' || pCatId === 'personal-care' || pCat === 'skincare' || pCat === 'personal-care')
  ) {
    return true;
  }

  // Handle multiple category assignments (categoryIds array)
  if (Array.isArray(product.categoryIds)) {
    const foundInIds = product.categoryIds.some(id => {
      const val = String(id).trim().toLowerCase();
      if (val === target) return true;
      if ((target === 'skincare' || target === 'personal-care') && (val === 'skincare' || val === 'personal-care')) return true;
      return false;
    });
    if (foundInIds) return true;
  }

  // Handle multiple category assignments (categories array)
  if (Array.isArray(product.categories)) {
    const foundInCategories = product.categories.some(c => {
      const val = String(c).trim().toLowerCase();
      if (val === target) return true;
      if ((target === 'skincare' || target === 'personal-care') && (val === 'skincare' || val === 'personal-care')) return true;
      return false;
    });
    if (foundInCategories) return true;
  }

  return false;
}

export function isProductInConcern(product, targetConcern) {
  if (!targetConcern || targetConcern === 'all') return true;
  if (!product) return false;

  const target = String(targetConcern).trim().toLowerCase();
  const matchesSingle = (val) => {
    const clean = String(val || '').trim().toLowerCase();
    if (!clean) return false;
    if (clean === target) return true;
    // Preserve joint combo assigned under legacy 'joint-pain-care'
    if (target === 'joint-pain-relief' && clean === 'joint-pain-care') return true;
    // Include 'skin-glow-acne' personal-care skin items under Skin Care
    if (target === 'skin-personal-care' && clean === 'skin-glow-acne') return true;
    return false;
  };

  if (matchesSingle(product.concernId) || matchesSingle(product.concernCategory)) {
    return true;
  }
  if (Array.isArray(product.concerns) && product.concerns.some(matchesSingle)) {
    return true;
  }
  return false;
}

export function isProductInCollection(product, targetCollection) {
  if (!targetCollection || targetCollection === 'all') return true;
  if (!product) return false;

  const target = String(targetCollection).trim().toLowerCase();
  if (target === 'bestsellers') return Boolean(product.isBestseller);
  if (target === 'new-arrivals') return Boolean(product.isNew || product.isNewArrival);
  if (target === 'featured') return Boolean(product.isFeatured);
  if (target === 'combos') return isProductInCategory(product, 'combos');
  return false;
}
