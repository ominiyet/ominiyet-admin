"use client";

import React, { useState, useEffect } from "react";
import {
  productService,
  ProductItem,
  ProductFormData,
} from "../../service/productService";
import {
  productCategoryService,
  ProductCategoryItem,
  ProductCategoryFormData,
} from "../../service/productCategoryService";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Search,
  ShoppingBag,
  Layers,
  Tag,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { ImageUploadInput } from "../common/ImageUploadInput";

export const ProductManager: React.FC = () => {
  // Navigation / Tab state: 'products' | 'categories'
  const [activeTab, setActiveTab] = useState<"products" | "categories">("products");

  // Products state
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<ProductCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("ALL");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Product Dialog state
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [productForm, setProductForm] = useState<ProductFormData>({
    slug: "",
    name: "",
    categorySlug: "tea",
    categoryName: "Pure Ceylon Tea",
    tag: "",
    badge: "",
    origin: "",
    description: "",
    imageUrl: "",
    galleryImages: "",
    inquiryMessage: "",
    displayOrder: 1,
    isActive: true,
  });

  // Category Dialog state
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategoryItem | null>(null);
  const [categoryForm, setCategoryForm] = useState<ProductCategoryFormData>({
    slug: "",
    name: "",
    description: "",
    icon: "🛍️",
    displayOrder: 1,
    isActive: true,
  });

  // Delete confirmations
  const [deleteProductConfirmId, setDeleteProductConfirmId] = useState<string | null>(null);
  const [deleteCategoryConfirmId, setDeleteCategoryConfirmId] = useState<string | null>(null);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        productService.getAllProducts(),
        productCategoryService.getAllCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load products and categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ── Product CRUD Handlers ──
  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    const defaultCat = categories.length > 0 ? categories[0] : null;
    setProductForm({
      slug: "",
      name: "",
      categorySlug: defaultCat ? defaultCat.slug : "tea",
      categoryName: defaultCat ? defaultCat.name : "Pure Ceylon Tea",
      tag: "",
      badge: "Master Selection",
      origin: "Sri Lanka",
      description: "",
      imageUrl: "",
      galleryImages: "",
      inquiryMessage: "",
      displayOrder: products.length + 1,
      isActive: true,
    });
    setIsProductDialogOpen(true);
  };

  const handleOpenEditProduct = (prod: ProductItem) => {
    setEditingProduct(prod);
    setProductForm({
      slug: prod.slug,
      name: prod.name,
      categorySlug: prod.categorySlug,
      categoryName: prod.categoryName || "",
      tag: prod.tag || "",
      badge: prod.badge || "",
      origin: prod.origin || "",
      description: prod.description,
      imageUrl: prod.imageUrl,
      galleryImages: prod.galleryImages || "",
      inquiryMessage: prod.inquiryMessage || "",
      displayOrder: prod.displayOrder,
      isActive: prod.active,
    });
    setIsProductDialogOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showStatus("error", "Product name is required.");
      return;
    }
    if (!productForm.categorySlug.trim()) {
      showStatus("error", "Category is required.");
      return;
    }
    if (!productForm.description.trim()) {
      showStatus("error", "Description is required.");
      return;
    }
    if (!productForm.imageUrl.trim()) {
      showStatus("error", "Product image is required.");
      return;
    }

    // Attach category name from slug if missing
    const matchedCategory = categories.find((c) => c.slug === productForm.categorySlug);
    const finalForm: ProductFormData = {
      ...productForm,
      categoryName: matchedCategory ? matchedCategory.name : productForm.categoryName,
    };

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, finalForm);
        showStatus("success", `Product "${finalForm.name}" updated successfully.`);
      } else {
        await productService.createProduct(finalForm);
        showStatus("success", `Product "${finalForm.name}" created successfully.`);
      }
      setIsProductDialogOpen(false);
      loadData();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save product.");
    }
  };

  const handleToggleProductActive = async (id: string, currentActive: boolean) => {
    try {
      await productService.toggleActive(id);
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, active: !currentActive } : p))
      );
      showStatus("success", "Product visibility updated.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle product status.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await productService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteProductConfirmId(null);
      showStatus("success", "Product deleted successfully.");
    } catch (err: any) {
      showStatus("error", "Failed to delete product.");
    }
  };

  const handleMoveProductOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= products.length) return;

    const newOrder = [...products];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);

    setProducts(newOrder);

    try {
      await productService.reorderProducts(newOrder.map((p) => p.id));
      showStatus("success", "Products order updated.");
    } catch (err: any) {
      showStatus("error", "Failed to save product order.");
      loadData();
    }
  };

  // ── Category CRUD Handlers ──
  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      slug: "",
      name: "",
      description: "",
      icon: "🛍️",
      displayOrder: categories.length + 1,
      isActive: true,
    });
    setIsCategoryDialogOpen(true);
  };

  const handleOpenEditCategory = (cat: ProductCategoryItem) => {
    setEditingCategory(cat);
    setCategoryForm({
      slug: cat.slug,
      name: cat.name,
      description: cat.description || "",
      icon: cat.icon || "🛍️",
      displayOrder: cat.displayOrder,
      isActive: cat.active,
    });
    setIsCategoryDialogOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      showStatus("error", "Category name is required.");
      return;
    }

    try {
      if (editingCategory) {
        await productCategoryService.updateCategory(editingCategory.id, categoryForm);
        showStatus("success", `Category "${categoryForm.name}" updated successfully.`);
      } else {
        await productCategoryService.createCategory(categoryForm);
        showStatus("success", `Category "${categoryForm.name}" created successfully.`);
      }
      setIsCategoryDialogOpen(false);
      loadData();
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to save category.");
    }
  };

  const handleToggleCategoryActive = async (id: string, currentActive: boolean) => {
    try {
      await productCategoryService.toggleActive(id);
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: !currentActive } : c))
      );
      showStatus("success", "Category visibility updated.");
    } catch (err: any) {
      showStatus("error", "Failed to toggle category status.");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await productCategoryService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setDeleteCategoryConfirmId(null);
      showStatus("success", "Category deleted successfully.");
    } catch (err: any) {
      showStatus("error", "Failed to delete category.");
    }
  };

  const handleMoveCategoryOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const newOrder = [...categories];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);

    setCategories(newOrder);

    try {
      await productCategoryService.reorderCategories(newOrder.map((c) => c.id));
      showStatus("success", "Category order updated.");
    } catch (err: any) {
      showStatus("error", "Failed to save category order.");
      loadData();
    }
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategoryFilter === "ALL" ||
      p.categorySlug.toLowerCase() === selectedCategoryFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.tag && p.tag.toLowerCase().includes(q)) ||
      (p.origin && p.origin.toLowerCase().includes(q)) ||
      (p.badge && p.badge.toLowerCase().includes(q)) ||
      p.description.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Status Toast Alert */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6500]/10 text-[#FF6500] uppercase tracking-wider">
              Ceylon Artisan Treasures
            </span>
            <span className="text-xs text-gray-500">
              • {products.length} Products across {categories.length} Categories
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E] mt-1 tracking-tight">
            Curated Ceylon Artisan Products & Categories
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage authentic Ceylon teas, organic cinnamon, wild honey, gemstones, and handicrafts. Completely inquiry-based via WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {activeTab === "products" ? (
            <button
              onClick={handleOpenCreateProduct}
              className="px-4 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          ) : (
            <button
              onClick={handleOpenCreateCategory}
              className="px-4 py-2 rounded-xl bg-[#1A7A6E] hover:bg-[#156359] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          )}

          <button
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            title="Refresh items"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Top Tab Switcher: Products vs Categories */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "products"
              ? "bg-[#1A1A2E] text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Artisan Products ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("categories")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === "categories"
              ? "bg-[#1A1A2E] text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Product Categories ({categories.length})</span>
        </button>
      </div>

      {/* ── TAB 1: PRODUCTS LIST ── */}
      {activeTab === "products" && (
        <div className="space-y-4">
          {/* Category Filter Pills & Search */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs space-y-3">
            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCategoryFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategoryFilter === "ALL"
                    ? "bg-[#1A7A6E] text-white shadow-xs"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Categories ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categorySlug === cat.slug).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategoryFilter(cat.slug)}
                    className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                      selectedCategoryFilter === cat.slug
                        ? "bg-[#1A7A6E] text-white shadow-xs"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <span>{cat.icon || "📦"}</span>
                    <span>{cat.name}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products by name, tag, origin, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium px-2 py-1"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Products List */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            {loading ? (
              <div className="py-20 text-center">
                <RefreshCw className="w-6 h-6 text-[#FF6500] animate-spin mx-auto mb-2" />
                <p className="text-xs text-gray-500">Loading products...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-16 text-center">
                <ShoppingBag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No products found</p>
                <p className="text-xs text-gray-400 mt-1">
                  Try adjusting the filter or click &quot;Add Product&quot; to create a new one.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredProducts.map((prod, idx) => (
                  <div
                    key={prod.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/60 transition-colors"
                  >
                    {/* Left: Reorder & Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex flex-col gap-1 pt-1">
                        <button
                          onClick={() => handleMoveProductOrder(idx, "up")}
                          disabled={idx === 0}
                          className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveProductOrder(idx, "down")}
                          disabled={idx === filteredProducts.length - 1}
                          className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Thumbnail */}
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                        {prod.imageUrl ? (
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ShoppingBag className="w-6 h-6" />
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#1A1A2E] truncate">
                            {prod.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1A7A6E]/15 text-[#1A7A6E] border border-[#1A7A6E]/20">
                            {prod.categoryName || prod.categorySlug}
                          </span>
                          {prod.badge && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              {prod.badge}
                            </span>
                          )}
                          {prod.tag && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-700">
                              {prod.tag}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          {prod.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-gray-400">
                          {prod.origin && (
                            <span className="flex items-center gap-1 text-[#FF6500] font-medium">
                              <MapPin className="w-3 h-3" />
                              {prod.origin}
                            </span>
                          )}
                          <span className="text-gray-400">
                            Order #{prod.displayOrder}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      <button
                        onClick={() => handleToggleProductActive(prod.id, prod.active)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                          prod.active
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {prod.active ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleOpenEditProduct(prod)}
                        className="p-2 rounded-lg text-gray-500 hover:text-[#1A73E8] hover:bg-blue-50 transition-colors"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {deleteProductConfirmId === prod.id ? (
                        <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg">
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded text-[11px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteProductConfirmId(null)}
                            className="p-1 text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteProductConfirmId(prod.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: CATEGORIES LIST ── */}
      {activeTab === "categories" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div>
              <h2 className="text-sm font-bold text-[#1A1A2E]">
                Product Categories ({categories.length})
              </h2>
              <p className="text-xs text-gray-500">
                These categories drive the top navigation filter pill bar on the public website.
              </p>
            </div>
            <button
              onClick={handleOpenCreateCategory}
              className="px-3.5 py-1.5 rounded-xl bg-[#1A7A6E] hover:bg-[#156359] text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>

          {categories.length === 0 ? (
            <div className="py-16 text-center">
              <Layers className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-700">No categories found</p>
              <p className="text-xs text-gray-400 mt-1">
                Click &quot;Add Category&quot; to create your first product category.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {categories.map((cat, idx) => {
                const count = products.filter((p) => p.categorySlug === cat.slug).length;
                return (
                  <div
                    key={cat.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/60 transition-colors"
                  >
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex flex-col gap-1 pt-1">
                        <button
                          onClick={() => handleMoveCategoryOrder(idx, "up")}
                          disabled={idx === 0}
                          className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveCategoryOrder(idx, "down")}
                          disabled={idx === categories.length - 1}
                          className="p-1 rounded text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shrink-0">
                        {cat.icon || "📦"}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-[#1A1A2E]">
                            {cat.name}
                          </h3>
                          <span className="font-mono text-[10px] text-gray-400 px-1.5 py-0.5 rounded bg-gray-100">
                            /{cat.slug}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF6500]/10 text-[#FF6500]">
                            {count} {count === 1 ? "Product" : "Products"}
                          </span>
                        </div>

                        {cat.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      <button
                        onClick={() => handleToggleCategoryActive(cat.id, cat.active)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                          cat.active
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {cat.active ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleOpenEditCategory(cat)}
                        className="p-2 rounded-lg text-gray-500 hover:text-[#1A73E8] hover:bg-blue-50 transition-colors"
                        title="Edit Category"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {deleteCategoryConfirmId === cat.id ? (
                        <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg">
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded text-[11px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteCategoryConfirmId(null)}
                            className="p-1 text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteCategoryConfirmId(cat.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── MODAL 1: Create / Edit Product Dialog (Responsive with sticky header & footer) ── */}
      {isProductDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] sm:max-h-[90vh] overflow-hidden">
            {/* Sticky Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1A1A2E]">
                  {editingProduct ? "Edit Artisan Product" : "Add New Artisan Product"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Configure product details, origin, and WhatsApp inquiry options (no price required).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProductDialogOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="product-form" onSubmit={handleProductSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Single-Estate Nuwara Eliya BOPF Ceylon Tea"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>

              {/* Category & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={productForm.categorySlug}
                    onChange={(e) => {
                      const slug = e.target.value;
                      const matched = categories.find((c) => c.slug === slug);
                      setProductForm({
                        ...productForm,
                        categorySlug: slug,
                        categoryName: matched ? matched.name : slug,
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500] bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.icon ? `${c.icon} ` : ""}{c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Quality Badge
                  </label>
                  <input
                    type="text"
                    value={productForm.badge || ""}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                    placeholder="e.g. Master Selection, Export Quality, SLGJA Certified"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
              </div>

              {/* Tag & Origin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tag / Collection (Optional)
                  </label>
                  <input
                    type="text"
                    value={productForm.tag || ""}
                    onChange={(e) => setProductForm({ ...productForm, tag: e.target.value })}
                    placeholder="e.g. Highland Harvest, Pure Cinnamomum Verum"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Origin / Region
                  </label>
                  <input
                    type="text"
                    value={productForm.origin || ""}
                    onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })}
                    placeholder="e.g. Nuwara Eliya · 6,000 ft, Mirissa Organic Groves"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Product Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Detailed notes on flavour profile, ethical provenance, harvesting methods, or heritage authenticity..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>

              {/* Cover Photo */}
              <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/80">
                <ImageUploadInput
                  label="Product Cover Photo"
                  required
                  value={productForm.imageUrl}
                  onChange={(url) => setProductForm({ ...productForm, imageUrl: url })}
                  placeholder="Upload product image or enter high-res URL"
                />
              </div>

              {/* Custom WhatsApp Inquiry Note */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Custom WhatsApp Inquiry Message (Optional)
                </label>
                <input
                  type="text"
                  value={productForm.inquiryMessage || ""}
                  onChange={(e) => setProductForm({ ...productForm, inquiryMessage: e.target.value })}
                  placeholder="Default: Hi Ominiyet Villa, I am interested in [Product Name]"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#FF6500]"
                />
              </div>
            </form>

            {/* Sticky / Pinned Footer */}
            <div className="px-5 py-3.5 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-gray-50/80">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={productForm.isActive}
                  onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
                  className="rounded text-[#FF6500] focus:ring-0"
                />
                <span className="text-xs font-medium text-gray-700">Display this product on website</span>
              </label>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductDialogOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="product-form"
                  className="px-5 py-2 rounded-xl bg-[#FF6500] hover:bg-[#e05900] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 2: Create / Edit Category Dialog ── */}
      {isCategoryDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-hidden">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] overflow-hidden">
            {/* Sticky Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1A1A2E]">
                  {editingCategory ? "Edit Product Category" : "Add Product Category"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Categories group artisan items and appear in the pill bar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryDialogOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="category-form" onSubmit={handleCategorySubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    placeholder="e.g. Pure Ceylon Tea"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Icon Emoji
                  </label>
                  <input
                    type="text"
                    value={categoryForm.icon || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                    placeholder="e.g. 🍵, 🍂"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A7A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Category URL Slug (Optional)
                </label>
                <input
                  type="text"
                  value={categoryForm.slug || ""}
                  onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                  placeholder="e.g. tea, spices, gems (leave blank to auto-generate)"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A7A6E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={categoryForm.description || ""}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="Brief summary of items in this category..."
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A7A6E]"
                />
              </div>
            </form>

            {/* Sticky / Pinned Footer */}
            <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/80">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={categoryForm.isActive}
                  onChange={(e) => setCategoryForm({ ...categoryForm, isActive: e.target.checked })}
                  className="rounded text-[#1A7A6E] focus:ring-0"
                />
                <span className="text-xs font-medium text-gray-700">Active</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryDialogOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="category-form"
                  className="px-5 py-2 rounded-xl bg-[#1A7A6E] hover:bg-[#156359] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
