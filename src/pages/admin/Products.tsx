import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Package,
  Upload,
  Loader2,
  FolderPlus
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useBulkDeleteProducts, useBulkUpdateProducts, useBulkUpdateStock } from "@/hooks/useProductMutations";
import { useCategories, useCreateCategory } from "@/hooks/useCategoryMutations";
import { useActiveBrands } from "@/hooks/useBrandMutation"; // Assuming this hook fetches active brands
import { Product, CreateProductRequest, UpdateProductRequest } from "@/lib/services/productService";
import { Category, CreateCategoryRequest } from "@/lib/services/categoryService";
import { Brand } from "@/types/brand"; // Assuming you have this brand type definition

function getStatusColor(stock: number) {
  if (stock === 0) return "destructive";
  if (stock <= 10) return "secondary";
  return "default";
}

function getStatusLabel(stock: number) {
  if (stock === 0) return "Out of Stock";
  if (stock <= 10) return "Low Stock";
  return "In Stock";
}

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all"); // Add brand filter state
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isBulkEditDialogOpen, setIsBulkEditDialogOpen] = useState(false);
  const [isBulkStockDialogOpen, setIsBulkStockDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState<CreateProductRequest>({
    name: "",
    description: "",
    price: 0,
    category: "",
    brand: "", // Add brand field
    stock: 0,
    images: [],
  });
  const [newCategory, setNewCategory] = useState<CreateCategoryRequest>({
    name: "",
    description: "",
  });
  const [editForm, setEditForm] = useState<UpdateProductRequest>({});
  const [bulkEditForm, setBulkEditForm] = useState<{ category?: string; brand?: string; price?: number }>({});
  const [bulkStockForm, setBulkStockForm] = useState<{ setTo: number }>({ setTo: 0 });

  // API Hooks
  const { data: products = [], isLoading, error } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: brands = [], isLoading: brandsLoading } = useActiveBrands();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const bulkDeleteProducts = useBulkDeleteProducts();
  const bulkUpdateProducts = useBulkUpdateProducts();
  const bulkUpdateStock = useBulkUpdateStock();
  const createCategory = useCreateCategory();

  // Filter products based on search, category, and brand
  const filteredProducts = products.filter((product: Product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const categoryId = typeof product.category === 'string' ? product.category : product.category?._id;
    const matchesCategory = selectedCategory === "all" || categoryId === selectedCategory;
    const matchesBrand = selectedBrand === "all" || product.brand?._id === selectedBrand;
    return matchesSearch && matchesCategory && matchesBrand;
  });

  // Get category name by ID for display
  const getCategoryName = (category: string | { _id: string; name: string }) => {
    if (typeof category === 'object' && category?.name) {
      return category.name;
    }
    const cat = categories.find(c => c._id === category);
    return cat ? cat.name : category;
  };



  const handleAddProduct = () => {
    setIsAddDialogOpen(true);
  };

  const handleSaveProduct = () => {
    if (!newProduct.name || !newProduct.description || !newProduct.category || !newProduct.brand || newProduct.price <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("name", newProduct.name);
    formData.append("description", newProduct.description);
    formData.append("price", newProduct.price.toString());
    formData.append("category", newProduct.category);
    formData.append("brand", newProduct.brand);
    formData.append("stock", newProduct.stock.toString());

    if (newProduct.images && newProduct.images.length > 0) {
      newProduct.images.forEach((img: File) => {
        formData.append("images", img, img.name);
      });
    }

    createProduct.mutate(formData, {
      onSuccess: () => {
        setIsAddDialogOpen(false);
        setNewProduct({
          name: "",
          description: "",
          price: 0,
          category: "",
          brand: "",
          stock: 0,
          images: [],
        });
        toast({ title: "Product created successfully!" });
      },
      onError: (err) => {
        toast({ title: "Error creating product", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    const categoryId = typeof product.category === 'string' ? product.category : product.category?._id;
    setEditForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: categoryId,
      brand: product.brand?._id, 
      stock: product.stock,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (!editingProduct) return;

    const formData = new FormData();
    if (editForm.name) formData.append("name", editForm.name);
    if (editForm.description) formData.append("description", editForm.description);
    if (editForm.price !== undefined) formData.append("price", editForm.price.toString());
    if (editForm.category) formData.append("category", editForm.category);
    if (editForm.brand) formData.append("brand", editForm.brand);
    if (editForm.stock !== undefined) formData.append("stock", editForm.stock.toString());

    if (editForm.images && editForm.images.length > 0) {
      editForm.images.forEach((img: File) => {
        formData.append("images", img);
      });
    }

    updateProduct.mutate(
      { id: editingProduct._id, data: formData },
      {
        onSuccess: () => {
          setIsEditDialogOpen(false);
          setEditingProduct(null);
          setEditForm({});
          toast({ title: "Product updated successfully!" });
        },
        onError: (err) => {
          toast({ title: "Error updating product", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const handleDeleteProduct = (product: Product) => {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      deleteProduct.mutate(product._id);
    }
  };

  const handleViewOnSite = (product: Product) => {
    toast({
      title: "View Product",
      description: `Opening ${product.name} on the website...`,
    });
  };

  const handleAddCategory = () => {
    setIsAddCategoryDialogOpen(true);
  };

  const handleSaveCategory = () => {
    if (!newCategory.name) {
      toast({
        title: "Validation Error",
        description: "Please enter a category name.",
        variant: "destructive",
      });
      return;
    }

    createCategory.mutate(newCategory, {
      onSuccess: () => {
        setIsAddCategoryDialogOpen(false);
        setNewCategory({ name: "", description: "" });
        toast({ title: "Category created successfully!" });
      },
      onError: (err) => {
        toast({ title: "Error creating category", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleBulkEdit = () => {
    if (selectedProducts.length === 0) {
      toast({
        title: "No Products Selected",
        description: "Please select products to edit.",
        variant: "destructive",
      });
      return;
    }
    setIsBulkEditDialogOpen(true);
  };

  const handleBulkStock = () => {
    if (selectedProducts.length === 0) {
      toast({
        title: "No Products Selected",
        description: "Please select products to update stock.",
        variant: "destructive",
      });
      return;
    }
    setIsBulkStockDialogOpen(true);
  };

  const handleBulkDelete = () => {
    if (selectedProducts.length === 0) {
      toast({
        title: "No Products Selected",
        description: "Please select products to delete.",
        variant: "destructive",
      });
      return;
    }
    setIsBulkDeleteDialogOpen(true);
  };

  const handleBulkEditSave = () => {
    if (Object.keys(bulkEditForm).length === 0) {
      toast({
        title: "No Changes",
        description: "Please make changes before saving.",
        variant: "destructive",
      });
      return;
    }

    bulkUpdateProducts.mutate(
      { ids: selectedProducts, ...bulkEditForm },
      {
        onSuccess: () => {
          setIsBulkEditDialogOpen(false);
          setSelectedProducts([]);
          setBulkEditForm({});
          toast({ title: "Bulk edit successful!" });
        },
        onError: (err) => {
          toast({ title: "Error in bulk edit", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const handleBulkStockSave = () => {
    if (bulkStockForm.setTo < 0) {
      toast({
        title: "Invalid Stock",
        description: "Stock cannot be negative.",
        variant: "destructive",
      });
      return;
    }

    bulkUpdateStock.mutate(
      { ids: selectedProducts, setTo: bulkStockForm.setTo },
      {
        onSuccess: () => {
          setIsBulkStockDialogOpen(false);
          setSelectedProducts([]);
          setBulkStockForm({ setTo: 0 });
          toast({ title: "Bulk stock update successful!" });
        },
        onError: (err) => {
          toast({ title: "Error in bulk stock update", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const handleBulkDeleteConfirm = () => {
    bulkDeleteProducts.mutate(
      { ids: selectedProducts },
      {
        onSuccess: () => {
          setIsBulkDeleteDialogOpen(false);
          setSelectedProducts([]);
          toast({ title: "Bulk delete successful!" });
        },
        onError: (err) => {
          toast({ title: "Error in bulk delete", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const selectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedProducts(filteredProducts.map((product: Product) => product._id));
    } else {
      setSelectedProducts([]);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      toast({
        title: "Too Many Images",
        description: "Maximum 5 images allowed.",
        variant: "destructive",
      });
      return;
    }
    if (isEdit) {
      setEditForm(prev => ({ ...prev, images: files }));
    } else {
      setNewProduct(prev => ({ ...prev, images: files }));
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive">Failed to load products</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground">
            Manage your solar product inventory
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddProduct}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter product name"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="brand">Brand</Label>
                  <Select
                    value={newProduct.brand}
                    onValueChange={(value) => setNewProduct(prev => ({ ...prev, brand: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands && brands.filter(Boolean).map((brand: Brand) => (
                        <SelectItem key={brand._id} value={brand._id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newProduct.category}
                  onValueChange={(value) => setNewProduct(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories && categories.filter(Boolean).map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter product description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (₦)</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="stock">Stock</Label>
                  <Input
                    id="stock"
                    type="number"
                    placeholder="0"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="images">Product Images (Max 5)</Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, false)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Upload up to 5 images, 2MB each
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveProduct}
                  disabled={createProduct.isPending}
                >
                  {createProduct.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Product'
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories && categories.filter(Boolean).map((category) => (
                <SelectItem key={category._id} value={category._id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Brands</SelectItem>
              {brands && brands.filter(Boolean).map((brand: Brand) => (
                <SelectItem key={brand._id} value={brand._id}>
                  {brand.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleAddCategory}>
            <FolderPlus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>

        {selectedProducts.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {selectedProducts.length} selected
            </span>
            <Button variant="outline" size="sm" onClick={handleBulkEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Bulk Edit
            </Button>
            <Button variant="outline" size="sm" onClick={handleBulkStock}>
              <Package className="mr-2 h-4 w-4" />
              Update Stock
            </Button>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input
                      type="checkbox"
                      checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                      onChange={selectAll}
                    />
                  </TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {isLoading ? 'Loading products...' : 'No products found'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product: Product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product._id)}
                        onChange={() => toggleSelect(product._id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                          {product.images && product.images.length > 0 ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-10 h-10 object-cover rounded-lg"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {product.description.substring(0, 50)}...
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{product.brand?.name ?? 'N/A'}</TableCell>
                    <TableCell>{getCategoryName(product.category)}</TableCell>
                    <TableCell>₦{product.price.toFixed(2)}</TableCell>
                    <TableCell>{product.stock}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(product.stock)}>
                        {getStatusLabel(product.stock)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewOnSite(product)}>
                            View on Site
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditProduct(product)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteProduct(product)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Product Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Product Name</Label>
                  <Input
                    id="edit-name"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-brand">Brand</Label>
                  <Select
                    value={editForm.brand || ''}
                    onValueChange={(value) => setEditForm(prev => ({ ...prev, brand: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands && brands.filter(Boolean).map((brand: Brand) => (
                        <SelectItem key={brand._id} value={brand._id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={editForm.category || ''}
                  onValueChange={(value) => setEditForm(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories && categories.filter(Boolean).map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editForm.description || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-price">Price (₦)</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    value={editForm.price || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-stock">Stock</Label>
                  <Input
                    id="edit-stock"
                    type="number"
                    value={editForm.stock || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-images">Replace Images (Max 5)</Label>
                <Input
                  id="edit-images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, true)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Upload up to 5 images, 2MB each. This will replace existing images.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleEditSave}
                  disabled={updateProduct.isPending}
                >
                  {updateProduct.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Product'
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Bulk Edit Dialog */}
      <Dialog open={isBulkEditDialogOpen} onOpenChange={setIsBulkEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Edit Products</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Edit {selectedProducts.length} selected product(s):</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="bulk-category">Category</Label>
                <Select
                  value={bulkEditForm.category || ''}
                  onValueChange={(value) => setBulkEditForm(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Change category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories && categories.filter(Boolean).map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="bulk-brand">Brand</Label>
                <Select
                  value={bulkEditForm.brand || ''}
                  onValueChange={(value) => setBulkEditForm(prev => ({ ...prev, brand: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Change brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands && brands.filter(Boolean).map((brand) => (
                      <SelectItem key={brand._id} value={brand._id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="bulk-price">Price (₦)</Label>
                <Input
                  id="bulk-price"
                  type="number"
                  placeholder="Change price"
                  value={bulkEditForm.price || ''}
                  onChange={(e) => setBulkEditForm(prev => ({ ...prev, price: parseFloat(e.target.value) || undefined }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsBulkEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleBulkEditSave}
                disabled={bulkUpdateProducts.isPending}
              >
                {bulkUpdateProducts.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Stock Dialog */}
      <Dialog open={isBulkStockDialogOpen} onOpenChange={setIsBulkStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Update Stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Update stock for {selectedProducts.length} selected product(s):</p>
            <div>
              <Label htmlFor="bulk-stock-value">Set Stock To</Label>
              <Input
                id="bulk-stock-value"
                type="number"
                placeholder="e.g. 100"
                value={bulkStockForm.setTo}
                onChange={(e) => setBulkStockForm({ setTo: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsBulkStockDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleBulkStockSave}
                disabled={bulkUpdateStock.isPending}
              >
                {bulkUpdateStock.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Stock'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Dialog */}
      <Dialog open={isBulkDeleteDialogOpen} onOpenChange={setIsBulkDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Bulk Deletion</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm">Are you sure you want to delete {selectedProducts.length} product(s)? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsBulkDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleBulkDeleteConfirm}
                disabled={bulkDeleteProducts.isPending}
              >
                {bulkDeleteProducts.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete Forever'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-category-name">Category Name</Label>
              <Input
                id="new-category-name"
                placeholder="e.g. Solar Panels"
                value={newCategory.name}
                onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="new-category-description">Description (optional)</Label>
              <Textarea
                id="new-category-description"
                placeholder="Describe the category"
                value={newCategory.description}
                onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddCategoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveCategory}
                disabled={createCategory.isPending}
              >
                {createCategory.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Category'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}