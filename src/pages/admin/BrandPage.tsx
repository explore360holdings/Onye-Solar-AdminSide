import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useBrands,
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
  useBulkUpdateBrands,
  useActiveBrands,
} from '@/hooks/useBrandMutation';
import { BrandTable } from '@/components/BrandTable';
import { BrandForm } from '@/components/BrandForm';
import { BrandStatistic } from '@/components/BrandStats';
import { Brand, BrandInput } from '@/types/brand';
import { Plus, Search, Package2 } from 'lucide-react';

interface PaginatedBrands {
  brands: Brand[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function BrandManagement() {
  const [currentTab, setCurrentTab] = useState('brands');
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: brandsData, isLoading } = useBrands({
    page: currentPage,
    limit: 10,
    search: searchQuery || undefined,
  }) as { data: PaginatedBrands | undefined; isLoading: boolean };

  const { data: activeBrandsData, isLoading: isLoadingActive } = useActiveBrands() as { 
    data: Brand[] | undefined; 
    isLoading: boolean;
  };

  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const bulkUpdateBrands = useBulkUpdateBrands();

  // ✅ Fixed: Handle FormData from BrandForm
  const handleCreateOrUpdate = (formData: FormData) => {
    // Extract data from FormData
    const brandData: BrandInput = {
      name: formData.get('name') as string,
      logo: formData.get('logo') as File | undefined,
      country: formData.get('country') as string,
      website: formData.get('website') as string,
      isActive: formData.get('isActive') === 'true',
    };

    if (editingBrand) {
      updateBrand.mutate({ id: editingBrand._id, data: brandData });
    } else {
      createBrand.mutate(brandData);
    }
    setEditingBrand(null);
    setFormOpen(false);
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this brand?')) {
      deleteBrand.mutate(id);
    }
  };

  const handleBulkAction = (ids: string[], action: string) => {
    if (action === 'delete') {
      if (confirm(`Are you sure you want to delete ${ids.length} brand(s)?`)) {
        ids.forEach((id) => deleteBrand.mutate(id));
      }
    } else if (action === 'activate') {
      bulkUpdateBrands.mutate({ ids, updates: { isActive: true } });
    } else if (action === 'deactivate') {
      bulkUpdateBrands.mutate({ ids, updates: { isActive: false } });
    }
  };

  const totalPages = brandsData?.pagination.pages || 1;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package2 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Brand Management</h1>
                <p className="text-muted-foreground">
                  Manage all brands, their products, and statistics
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setEditingBrand(null);
                setFormOpen(true);
              }}
              className="bg-primary hover:bg-accent"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Brand
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-secondary">
              <TabsTrigger value="brands">All Brands</TabsTrigger>
              <TabsTrigger value="active">Active Brands</TabsTrigger>
              <TabsTrigger value="stats">Brand Stats</TabsTrigger>
            </TabsList>

            {currentTab === 'brands' && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search brands..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            )}
          </div>

          {/* All Brands Tab */}
          <TabsContent value="brands" className="space-y-4">
            <BrandTable
              brands={brandsData?.brands || []}
              loading={isLoading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onBulkAction={handleBulkAction}
            />

            {/* Pagination */}
            {brandsData && brandsData.pagination.total > brandsData.pagination.limit && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Active Brands Tab */}
          <TabsContent value="active" className="space-y-4">
            <div className="rounded-lg border bg-card p-4">
              <h2 className="text-xl font-semibold mb-4">Active Brands</h2>
              <BrandTable
                brands={activeBrandsData || []}
                loading={isLoadingActive}
                showActions={false}
                compact={true}
              />
            </div>
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-4">
            <BrandStatistic brands={brandsData?.brands || []} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Brand Form Dialog */}
      <BrandForm
        open={formOpen}
        onOpenChange={setFormOpen}
        brand={editingBrand}
        onSubmit={handleCreateOrUpdate}
      />
    </div>
  );
}