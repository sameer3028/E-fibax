import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutTemplate,
  Plus,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Eye,
  Monitor,
  Smartphone,
  Save,
  Send,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Image as ImageIcon,
  X,
  ExternalLink
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import {
  APLUS_MODULE_DEFINITIONS,
  APLUS_ICON_OPTIONS,
  getAplusModuleLabel,
  createDefaultAplusModule
} from '../../utils/aplusConfig';
import { APlusContentRenderer } from '../aplus/APlusContentRenderer';

function getAdminHeaders() {
  const token =
    localStorage.getItem('fibax_admin_token') ||
    sessionStorage.getItem('fibax_admin_token') ||
    localStorage.getItem('adminToken') ||
    '';
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function APlusContentManager({ initialProductId = '' }) {
  const [catalogOverview, setCatalogOverview] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(initialProductId || '3430');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(false);

  const [entryState, setEntryState] = useState(null);
  const [draftModules, setDraftModules] = useState([]);
  const [enabled, setEnabled] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [confirmDeleteMod, setConfirmDeleteMod] = useState(null);
  const [uploadingKey, setUploadingKey] = useState('');
  const [savingAction, setSavingAction] = useState('');
  const [toast, setToast] = useState(null);

  // Preview modal state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [previewSource, setPreviewSource] = useState('draft'); // 'draft' | 'published'

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadCatalogOverview = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await apiRequest('/api/admin/aplus', { headers: getAdminHeaders() });
      if (res?.success && Array.isArray(res.data)) {
        setCatalogOverview(res.data);
        if (initialProductId) {
          setSelectedProductId(String(initialProductId));
        } else if (res.data.length > 0) {
          setSelectedProductId((prev) => {
            if (prev && res.data.some((p) => String(p.productId) === String(prev))) return prev;
            const mv = res.data.find((p) => String(p.productId) === '3430');
            return mv ? '3430' : String(res.data[0].productId);
          });
        }
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to load A+ catalog overview.');
    } finally {
      setLoadingList(false);
    }
  }, [initialProductId, showToast]);

  const loadProductAplus = useCallback(async (pid) => {
    if (!pid) return;
    setLoadingProduct(true);
    try {
      const res = await apiRequest(`/api/admin/aplus/${encodeURIComponent(pid)}`, {
        headers: getAdminHeaders()
      });
      if (res?.success && res.data) {
        setEntryState(res.data);
        const mods = Array.isArray(res.data.draftModules) ? res.data.draftModules : [];
        setDraftModules(mods);
        setEnabled(Boolean(res.data.enabled));
        setSelectedModuleId(mods[0]?.id || null);
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to load product A+ config.');
    } finally {
      setLoadingProduct(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCatalogOverview();
  }, [loadCatalogOverview]);

  useEffect(() => {
    if (initialProductId) {
      setSelectedProductId(String(initialProductId));
    }
  }, [initialProductId]);

  useEffect(() => {
    if (selectedProductId) {
      loadProductAplus(selectedProductId);
    }
  }, [selectedProductId, loadProductAplus]);

  const activeModule = draftModules.find((m) => m.id === selectedModuleId) || null;

  const updateActiveModule = (updater) => {
    if (!selectedModuleId) return;
    setDraftModules((prev) =>
      prev.map((m) => (m.id === selectedModuleId ? (typeof updater === 'function' ? updater(m) : { ...m, ...updater }) : m))
    );
  };

  const handleUploadImage = async (file, uploadKey, onSuccessUrl) => {
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      showToast('error', 'Unsupported image file. Please select JPG, PNG, or WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image exceeds the 5 MB upload size limit.');
      return;
    }

    setUploadingKey(uploadKey);
    try {
      const base64 = await fileToBase64(file);
      const res = await apiRequest('/api/admin/aplus/upload', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify({ image: base64, filename: file.name })
      });
      if (res?.success && res.url) {
        onSuccessUrl(res.url);
        showToast('success', 'Image uploaded securely.');
      } else {
        showToast('error', res?.error || 'Image upload failed.');
      }
    } catch (err) {
      showToast('error', err.message || 'Image upload failed.');
    } finally {
      setUploadingKey('');
    }
  };

  const handleAddModule = (type) => {
    const newMod = createDefaultAplusModule(type, draftModules.length + 1);
    setDraftModules((prev) => [...prev, newMod].map((m, idx) => ({ ...m, order: idx + 1 })));
    setSelectedModuleId(newMod.id);
    setAddMenuOpen(false);
    showToast('success', `Added "${getAplusModuleLabel(type)}" module to draft.`);
  };

  const handleMoveModule = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= draftModules.length) return;
    setDraftModules((prev) => {
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next.map((m, i) => ({ ...m, order: i + 1 }));
    });
  };

  const handleDropModule = (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    setDraftModules((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((m) => m.id === draggedId);
      const toIdx = next.findIndex((m) => m.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next.map((m, i) => ({ ...m, order: i + 1 }));
    });
    setDraggedId(null);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteMod) return;
    const removedId = confirmDeleteMod.id;
    setDraftModules((prev) => {
      const filtered = prev.filter((m) => m.id !== removedId).map((m, i) => ({ ...m, order: i + 1 }));
      if (selectedModuleId === removedId) {
        setSelectedModuleId(filtered[0]?.id || null);
      }
      return filtered;
    });
    setConfirmDeleteMod(null);
    showToast('success', 'Module removed from draft. Save or Publish to persist.');
  };

  const handleSaveAction = async (action) => {
    if (!selectedProductId) return;
    setSavingAction(action);
    try {
      const orderedDrafts = draftModules.map((m, idx) => ({ ...m, order: idx + 1 }));
      const payload = {
        action,
        enabled: action === 'publish' ? true : enabled,
        draftModules: orderedDrafts
      };
      const res = await apiRequest(`/api/admin/aplus/${encodeURIComponent(selectedProductId)}`, {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(payload)
      });
      if (res?.success && res.data) {
        setEntryState((prev) => ({ ...(prev || {}), ...res.data }));
        setEnabled(Boolean(res.data.enabled));
        setDraftModules(res.data.draftModules || orderedDrafts);
        await loadCatalogOverview();
        if (action === 'publish') {
          showToast('success', `Published A+ Content (v${res.data.publishedVersion}).`);
        } else if (action === 'unpublish') {
          showToast('success', 'A+ Content unpublished. Safe fallback is now active publicly.');
        } else {
          showToast('success', 'A+ draft saved without changing live published version.');
        }
      } else {
        showToast('error', res?.error || 'Failed to update A+ Content.');
      }
    } catch (err) {
      showToast('error', err.message || 'Save failed.');
    } finally {
      setSavingAction('');
    }
  };

  const filteredProducts = catalogOverview.filter((p) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.sku || '').toLowerCase().includes(q) ||
      String(p.productId || '').toLowerCase().includes(q)
    );
  });

  const publishedModulesForPreview = (entryState?.publishedModules || []).filter(
    (m) => m.enabled !== false && m.status !== 'draft'
  );
  const draftModulesForPreview = draftModules.filter((m) => m.enabled !== false && m.status !== 'draft');
  const previewModules = previewSource === 'published' ? publishedModulesForPreview : draftModulesForPreview;

  return (
    <div className="space-y-5" data-testid="aplus-content-manager">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Product Selector & Action Header */}
      <div className="bg-white rounded-2xl border border-sand-border p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-forest uppercase tracking-wider">
              <LayoutTemplate className="h-3.5 w-3.5 text-brand" />
              <span>Amazon-Style A+ Content CMS</span>
            </div>
            <h2 className="font-heading text-lg sm:text-xl font-extrabold text-forest-deep">
              Manage Product A+ Content Modules
            </h2>
            <p className="text-xs text-charcoal-muted">
              Select a product, build modular visual sections with separate desktop & mobile banners, preview layouts, save drafts, and publish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              disabled={loadingProduct}
              data-testid="aplus-preview-btn"
              className="px-3.5 py-2 rounded-xl border border-sand-border bg-sand/50 hover:bg-sand text-charcoal text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Eye className="h-3.5 w-3.5 text-forest" />
              <span>Preview Desktop & Mobile</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveAction('save_draft')}
              disabled={Boolean(savingAction) || loadingProduct}
              data-testid="aplus-save-draft-btn"
              className="px-3.5 py-2 rounded-xl border border-forest/30 bg-white hover:bg-forest/5 text-forest text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {savingAction === 'save_draft' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Draft</span>
            </button>

            {entryState?.status === 'published' && (
              <button
                type="button"
                onClick={() => handleSaveAction('unpublish')}
                disabled={Boolean(savingAction) || loadingProduct}
                data-testid="aplus-unpublish-btn"
                className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {savingAction === 'unpublish' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>Unpublish</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSaveAction('publish')}
              disabled={Boolean(savingAction) || loadingProduct}
              data-testid="aplus-publish-btn"
              className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
            >
              {savingAction === 'publish' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5 text-gold" />}
              <span>Publish A+ Content</span>
            </button>
          </div>
        </div>

        {/* Product Picker + Status Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-3 border-t border-sand-border items-center">
          <div className="lg:col-span-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-charcoal-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter products by title, SKU, or ID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-sand-border text-xs focus:ring-2 focus:ring-forest focus:outline-none bg-sand/20"
            />
          </div>

          <div className="lg:col-span-4">
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              disabled={loadingList}
              data-testid="aplus-product-selector"
              className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs font-semibold text-charcoal bg-white focus:ring-2 focus:ring-forest focus:outline-none"
            >
              {filteredProducts.map((p) => (
                <option key={p.productId} value={p.productId}>
                  {p.status === 'published' && p.enabled ? '● ' : '○ '}
                  {p.title} ({p.sku || p.productId})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-end gap-3">
            {/* Enable/Disable A+ Toggle */}
            <label className="inline-flex items-center gap-2 cursor-pointer select-none px-3 py-1.5 rounded-xl bg-sand/50 border border-sand-border">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                data-testid="aplus-enable-toggle"
                className="rounded border-sand-border text-forest focus:ring-forest h-4 w-4"
              />
              <span className="text-xs font-bold text-forest-deep">
                {enabled ? 'A+ Enabled' : 'A+ Disabled'}
              </span>
            </label>

            {/* Published Version Status */}
            <div className="flex items-center gap-2 text-xs">
              {entryState?.status === 'published' ? (
                <span
                  data-testid="aplus-published-version"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Published v{entryState.publishedVersion || 1}</span>
                </span>
              ) : (
                <span
                  data-testid="aplus-published-version"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-charcoal-muted border border-gray-200 font-bold"
                >
                  <span>Draft Only ({entryState?.publishedVersion ? `Prior v${entryState.publishedVersion}` : 'Unpublished'})</span>
                </span>
              )}

              {entryState?.product?.slug && (
                <a
                  href={`/product/${entryState.product.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-sand-border text-forest hover:bg-sand font-semibold"
                >
                  <span>View PDP</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Editor Workspace */}
      {loadingProduct ? (
        <div className="bg-white rounded-2xl border border-sand-border p-12 flex items-center justify-center gap-2 text-xs font-semibold text-charcoal-muted">
          <Loader2 className="h-5 w-5 animate-spin text-forest" />
          <span>Loading product A+ configuration...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Ordered Module Stack + Add Module */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-sand-border p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-forest-deep">
                Modules ({draftModules.length})
              </h3>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAddMenuOpen((v) => !v)}
                  data-testid="aplus-add-module-btn"
                  className="px-3 py-1.5 rounded-xl bg-forest text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-forest-light transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Module</span>
                </button>

                {addMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-sand-border shadow-xl z-30 p-2 space-y-1">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-charcoal-muted">
                      Choose Module Type
                    </div>
                    {APLUS_MODULE_DEFINITIONS.map((def) => (
                      <button
                        key={def.type}
                        type="button"
                        onClick={() => handleAddModule(def.type)}
                        data-testid={`aplus-add-type-${def.type}`}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-sand/70 transition-colors space-y-0.5"
                      >
                        <div className="text-xs font-bold text-forest-deep">{def.label}</div>
                        <div className="text-[11px] text-charcoal-muted leading-snug">{def.description}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {draftModules.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-sand-border text-center text-xs text-charcoal-muted space-y-2">
                <p>No A+ modules added for this product yet.</p>
                <p>The product currently uses its safe default layout. Click "Add Module" above to start building custom A+ Content.</p>
              </div>
            ) : (
              <div className="space-y-2" data-testid="aplus-module-list">
                {draftModules.map((mod, idx) => {
                  const isSelected = mod.id === selectedModuleId;
                  return (
                    <div
                      key={mod.id}
                      draggable
                      onDragStart={() => setDraggedId(mod.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropModule(mod.id)}
                      onClick={() => setSelectedModuleId(mod.id)}
                      data-testid={`aplus-module-item-${mod.id}`}
                      className={`p-3 rounded-xl border cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'border-forest bg-forest/5 ring-1 ring-forest/20'
                          : 'border-sand-border bg-white hover:bg-sand/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <GripVertical className="h-4 w-4 text-charcoal-muted flex-shrink-0 mt-0.5 cursor-grab" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sand text-forest-deep">
                                #{idx + 1} • {getAplusModuleLabel(mod.type)}
                              </span>
                              {mod.enabled === false && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-200 text-charcoal-muted">
                                  Hidden
                                </span>
                              )}
                              {mod.status === 'draft' && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                  Draft
                                </span>
                              )}
                            </div>
                            <div className="font-semibold text-xs text-charcoal truncate mt-1">
                              {mod.heading || '(Untitled Module)'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleMoveModule(idx, -1)}
                            disabled={idx === 0}
                            title="Move Up"
                            aria-label="Move module up"
                            className="p-1 rounded hover:bg-sand text-charcoal-muted disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveModule(idx, 1)}
                            disabled={idx === draftModules.length - 1}
                            title="Move Down"
                            aria-label="Move module down"
                            className="p-1 rounded hover:bg-sand text-charcoal-muted disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMod(mod)}
                            title="Delete Module"
                            aria-label="Delete module"
                            data-testid={`aplus-delete-module-${mod.id}`}
                            className="p-1 rounded hover:bg-red-50 text-charcoal-muted hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Selected Module Editor */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-sand-border p-5 sm:p-6 shadow-xs space-y-6">
            {!activeModule ? (
              <div className="py-16 text-center text-xs text-charcoal-muted">
                Select a module on the left or click "+ Add Module" to edit its content and images.
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sand-border">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand">
                      Editing: {getAplusModuleLabel(activeModule.type)}
                    </span>
                    <h3 className="font-heading text-base font-extrabold text-forest-deep">
                      {activeModule.heading || 'Untitled Module'}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeModule.enabled !== false}
                        onChange={(e) => updateActiveModule({ enabled: e.target.checked })}
                        className="rounded border-sand-border text-forest"
                      />
                      <span>Module Enabled</span>
                    </label>

                    <select
                      value={activeModule.status || 'published'}
                      onChange={(e) => updateActiveModule({ status: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg border border-sand-border text-xs font-semibold bg-white"
                    >
                      <option value="published">Ready to Publish</option>
                      <option value="draft">Keep as Module Draft</option>
                    </select>
                  </div>
                </div>

                {/* Common Copy Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                      Eyebrow Badge
                    </label>
                    <input
                      type="text"
                      value={activeModule.badge || ''}
                      onChange={(e) => updateActiveModule({ badge: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs focus:ring-2 focus:ring-forest focus:outline-none"
                    />
                  </div>

                  {activeModule.type === 'image_with_text' && (
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                        Desktop Image Alignment
                      </label>
                      <select
                        value={activeModule.imagePosition || 'right'}
                        onChange={(e) => updateActiveModule({ imagePosition: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs bg-white"
                      >
                        <option value="right">Image Right / Text Left</option>
                        <option value="left">Image Left / Text Right</option>
                      </select>
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                      Module Heading
                    </label>
                    <input
                      type="text"
                      value={activeModule.heading || ''}
                      onChange={(e) => updateActiveModule({ heading: e.target.value })}
                      data-testid="aplus-edit-heading"
                      className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs font-semibold focus:ring-2 focus:ring-forest focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                      Subheading
                    </label>
                    <input
                      type="text"
                      value={activeModule.subheading || ''}
                      onChange={(e) => updateActiveModule({ subheading: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs focus:ring-2 focus:ring-forest focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={activeModule.description || ''}
                      onChange={(e) => updateActiveModule({ description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs focus:ring-2 focus:ring-forest focus:outline-none"
                    />
                  </div>
                </div>

                {/* Desktop & Mobile Banner / Image Uploader */}
                {['hero_banner', 'image_with_text', 'full_width_image', 'ingredient_grid'].includes(activeModule.type) && (
                  <div className="p-4 rounded-2xl bg-sand/30 border border-sand-border space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-forest-deep uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="h-4 w-4 text-forest" />
                        <span>Module Visual Assets (Desktop & Mobile)</span>
                      </h4>
                      <span className="text-[11px] text-charcoal-muted">JPG, PNG, or WebP (Max 5 MB)</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Desktop Image */}
                      <div className="p-3 rounded-xl bg-white border border-sand-border space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-forest-deep flex items-center gap-1">
                            <Monitor className="h-3.5 w-3.5" />
                            <span>Desktop Image</span>
                          </span>
                          <label className="px-2.5 py-1 rounded-lg bg-forest text-white text-[11px] font-bold cursor-pointer hover:bg-forest-light inline-flex items-center gap-1">
                            {uploadingKey === 'desktop' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                            <span>{activeModule.desktopImage ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              data-testid="aplus-upload-desktop"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadImage(f, 'desktop', (url) => updateActiveModule({ desktopImage: url }));
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {activeModule.desktopImage ? (
                          <div className="relative rounded-lg bg-sand/30 border border-sand-border p-2 flex items-center justify-center h-32 overflow-hidden">
                            <img
                              src={activeModule.desktopImage}
                              alt={activeModule.altText || 'Desktop preview'}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="h-24 rounded-lg border border-dashed border-sand-border flex items-center justify-center text-[11px] text-charcoal-muted">
                            No desktop image uploaded
                          </div>
                        )}

                        <input
                          type="text"
                          value={activeModule.desktopImage || ''}
                          onChange={(e) => updateActiveModule({ desktopImage: e.target.value })}
                          placeholder="/uploads/..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand-border text-[11px] font-mono"
                        />
                      </div>

                      {/* Mobile Image */}
                      <div className="p-3 rounded-xl bg-white border border-sand-border space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-forest-deep flex items-center gap-1">
                            <Smartphone className="h-3.5 w-3.5" />
                            <span>Mobile Image</span>
                          </span>
                          <label className="px-2.5 py-1 rounded-lg bg-forest text-white text-[11px] font-bold cursor-pointer hover:bg-forest-light inline-flex items-center gap-1">
                            {uploadingKey === 'mobile' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                            <span>{activeModule.mobileImage ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              data-testid="aplus-upload-mobile"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadImage(f, 'mobile', (url) => updateActiveModule({ mobileImage: url }));
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {activeModule.mobileImage ? (
                          <div className="relative rounded-lg bg-sand/30 border border-sand-border p-2 flex items-center justify-center h-32 overflow-hidden">
                            <img
                              src={activeModule.mobileImage}
                              alt={activeModule.altText || 'Mobile preview'}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="h-24 rounded-lg border border-dashed border-sand-border flex items-center justify-center text-[11px] text-charcoal-muted">
                            No mobile image uploaded (uses desktop)
                          </div>
                        )}

                        <input
                          type="text"
                          value={activeModule.mobileImage || ''}
                          onChange={(e) => updateActiveModule({ mobileImage: e.target.value })}
                          placeholder="/uploads/..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand-border text-[11px] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-muted uppercase mb-1">
                        Image Alt Text (Accessibility & SEO)
                      </label>
                      <input
                        type="text"
                        value={activeModule.altText || ''}
                        onChange={(e) => updateActiveModule({ altText: e.target.value })}
                        data-testid="aplus-edit-alt"
                        placeholder="Describe the packaging or botanical contents shown in the image"
                        className="w-full px-3 py-2 rounded-xl border border-sand-border text-xs bg-white focus:ring-2 focus:ring-forest focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Highlights Editor (hero_banner / image_with_text) */}
                {['hero_banner', 'image_with_text'].includes(activeModule.type) && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-forest-deep uppercase">
                        Key Highlight Points
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveModule((m) => ({ ...m, highlights: [...(m.highlights || []), ''] }))
                        }
                        className="text-xs font-bold text-forest hover:text-brand inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Point</span>
                      </button>
                    </div>
                    {(activeModule.highlights || []).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActiveModule((m) => {
                              const next = [...(m.highlights || [])];
                              next[idx] = val;
                              return { ...m, highlights: next };
                            });
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-sand-border text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveModule((m) => ({
                              ...m,
                              highlights: (m.highlights || []).filter((_, i) => i !== idx)
                            }))
                          }
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cards Editor (three_column_features / ingredient_grid / product_gallery) */}
                {['three_column_features', 'ingredient_grid', 'product_gallery'].includes(activeModule.type) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-forest-deep uppercase">
                        Module Cards ({(activeModule.cards || []).length})
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveModule((m) => ({
                            ...m,
                            cards: [
                              ...(m.cards || []),
                              { title: 'New Item', subtitle: '', description: '', image: '', altText: '', icon: 'leaf' }
                            ]
                          }))
                        }
                        className="px-3 py-1 rounded-lg bg-forest/10 text-forest text-xs font-bold hover:bg-forest/20 inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Card</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(activeModule.cards || []).map((card, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl border border-sand-border bg-sand/20 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-forest uppercase">Card #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveModule((m) => ({
                                  ...m,
                                  cards: (m.cards || []).filter((_, i) => i !== idx)
                                }))
                              }
                              className="text-red-600 hover:bg-red-50 p-1 rounded"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={card.title || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveModule((m) => {
                                  const next = [...(m.cards || [])];
                                  next[idx] = { ...next[idx], title: val };
                                  return { ...m, cards: next };
                                });
                              }}
                              placeholder="Card Title"
                              className="px-2.5 py-1.5 rounded-lg border border-sand-border text-xs font-semibold bg-white"
                            />
                            <input
                              type="text"
                              value={card.subtitle || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveModule((m) => {
                                  const next = [...(m.cards || [])];
                                  next[idx] = { ...next[idx], subtitle: val };
                                  return { ...m, cards: next };
                                });
                              }}
                              placeholder="Subtitle / Botanical Part"
                              className="px-2.5 py-1.5 rounded-lg border border-sand-border text-xs bg-white"
                            />
                            <select
                              value={card.icon || 'leaf'}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveModule((m) => {
                                  const next = [...(m.cards || [])];
                                  next[idx] = { ...next[idx], icon: val };
                                  return { ...m, cards: next };
                                });
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-sand-border text-xs bg-white"
                            >
                              {APLUS_ICON_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  Icon: {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <textarea
                            rows={2}
                            value={card.description || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateActiveModule((m) => {
                                const next = [...(m.cards || [])];
                                next[idx] = { ...next[idx], description: val };
                                return { ...m, cards: next };
                              });
                            }}
                            placeholder="Factual description..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-sand-border text-xs bg-white"
                          />

                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <label className="px-2.5 py-1.5 rounded-lg border border-forest/30 bg-white text-forest text-[11px] font-bold cursor-pointer hover:bg-forest/5 inline-flex items-center gap-1 flex-shrink-0">
                              {uploadingKey === `card_${idx}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                              <span>Upload Card / Ingredient Image</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleUploadImage(f, `card_${idx}`, (url) => {
                                      updateActiveModule((m) => {
                                        const next = [...(m.cards || [])];
                                        next[idx] = { ...next[idx], image: url };
                                        return { ...m, cards: next };
                                      });
                                    });
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <input
                              type="text"
                              value={card.image || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveModule((m) => {
                                  const next = [...(m.cards || [])];
                                  next[idx] = { ...next[idx], image: val };
                                  return { ...m, cards: next };
                                });
                              }}
                              placeholder="Card image URL (optional)"
                              className="flex-1 px-2.5 py-1.5 rounded-lg border border-sand-border text-[11px] font-mono bg-white"
                            />
                            <input
                              type="text"
                              value={card.altText || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveModule((m) => {
                                  const next = [...(m.cards || [])];
                                  next[idx] = { ...next[idx], altText: val };
                                  return { ...m, cards: next };
                                });
                              }}
                              placeholder="Card image alt text"
                              className="flex-1 px-2.5 py-1.5 rounded-lg border border-sand-border text-[11px] bg-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Product Information Table Rows Editor */}
                {activeModule.type === 'product_information' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-forest-deep uppercase">
                        Important Information Rows ({(activeModule.infoRows || []).length})
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveModule((m) => ({
                            ...m,
                            infoRows: [...(m.infoRows || []), { label: '', value: '' }]
                          }))
                        }
                        className="px-3 py-1 rounded-lg bg-forest/10 text-forest text-xs font-bold hover:bg-forest/20 inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Info Row</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {(activeModule.infoRows || []).map((row, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start p-3 rounded-xl border border-sand-border bg-sand/20">
                          <input
                            type="text"
                            value={row.label || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateActiveModule((m) => {
                                const next = [...(m.infoRows || [])];
                                next[idx] = { ...next[idx], label: val };
                                return { ...m, infoRows: next };
                              });
                            }}
                            placeholder="Field Label (e.g. Storage)"
                            className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-sand-border text-xs font-bold bg-white"
                          />
                          <textarea
                            rows={2}
                            value={row.value || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateActiveModule((m) => {
                                const next = [...(m.infoRows || [])];
                                next[idx] = { ...next[idx], value: val };
                                return { ...m, infoRows: next };
                              });
                            }}
                            placeholder="Factual details..."
                            className="sm:col-span-7 px-2.5 py-1.5 rounded-lg border border-sand-border text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveModule((m) => ({
                                ...m,
                                infoRows: (m.infoRows || []).filter((_, i) => i !== idx)
                              }))
                            }
                            className="sm:col-span-1 p-1.5 rounded-lg hover:bg-red-50 text-red-600 justify-self-end"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteMod && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            data-testid="aplus-delete-confirm-modal"
            className="bg-white rounded-2xl max-w-md w-full p-5 border border-sand-border shadow-xl space-y-4"
          >
            <h4 className="font-heading font-bold text-base text-forest-deep">
              Delete A+ Module?
            </h4>
            <p className="text-xs text-charcoal-muted leading-relaxed">
              Remove <strong>{confirmDeleteMod.heading || getAplusModuleLabel(confirmDeleteMod.type)}</strong> from this draft? This does not affect the live published version until you click Publish.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMod(null)}
                className="px-3.5 py-2 rounded-xl border border-sand-border text-xs font-bold text-charcoal hover:bg-sand"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                data-testid="aplus-confirm-delete-btn"
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Desktop & Mobile Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div
            data-testid="aplus-preview-modal"
            className="bg-sand-warm rounded-3xl max-w-6xl w-full max-h-[90vh] flex flex-col border border-sand-border shadow-2xl overflow-hidden"
          >
            <div className="bg-white px-5 py-3.5 border-b border-sand-border flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h4 className="font-heading font-bold text-sm text-forest-deep">
                  A+ Content Live Layout Preview
                </h4>
                <div className="inline-flex rounded-xl border border-sand-border p-0.5 bg-sand/40 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewSource('draft')}
                    className={`px-3 py-1 rounded-lg ${previewSource === 'draft' ? 'bg-white text-forest shadow-2xs' : 'text-charcoal-muted'}`}
                  >
                    Current Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSource('published')}
                    className={`px-3 py-1 rounded-lg ${previewSource === 'published' ? 'bg-white text-forest shadow-2xs' : 'text-charcoal-muted'}`}
                  >
                    Published ({entryState?.publishedVersion ? `v${entryState.publishedVersion}` : 'None'})
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-sand-border p-0.5 bg-sand/40 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    data-testid="aplus-preview-desktop-btn"
                    className={`px-3 py-1 rounded-lg inline-flex items-center gap-1 ${
                      previewViewport === 'desktop' ? 'bg-forest text-white' : 'text-charcoal-muted'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    data-testid="aplus-preview-mobile-btn"
                    className={`px-3 py-1 rounded-lg inline-flex items-center gap-1 ${
                      previewViewport === 'mobile' ? 'bg-forest text-white' : 'text-charcoal-muted'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Mobile (390px)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close Preview"
                  className="p-1.5 rounded-lg hover:bg-sand text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div
                className={`mx-auto transition-all ${
                  previewViewport === 'mobile'
                    ? 'max-w-[390px] border-4 border-forest-deep/20 rounded-3xl p-3 bg-white shadow-lg'
                    : 'max-w-5xl w-full'
                }`}
              >
                {previewModules.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-sand-border p-12 text-center text-xs text-charcoal-muted">
                    No active modules in {previewSource === 'published' ? 'Published' : 'Draft'} view.
                  </div>
                ) : (
                  <APlusContentRenderer
                    modules={previewModules}
                    product={entryState?.product || null}
                    forceViewport={previewViewport}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
