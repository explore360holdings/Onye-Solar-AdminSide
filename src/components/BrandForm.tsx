import { useState, useEffect } from 'react';
import { Brand, BrandInput } from '@/types/brand';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Upload, X } from 'lucide-react';

interface BrandFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand?: Brand | null;
  onSubmit: (data: FormData) => void; // FormData for backend
}

export function BrandForm({ open, onOpenChange, brand, onSubmit }: BrandFormProps) {
  const [formData, setFormData] = useState<BrandInput>({
    name: '',
    logo: undefined,
    country: '',
    website: '',
    isActive: true,
  });

  const [logoPreview, setLogoPreview] = useState<string>('');

  // Update form when brand prop changes
  useEffect(() => {
    if (brand) {
      setFormData({
        name: brand.name || '',
        logo: undefined,
        country: brand.country || '',
        website: brand.website || '',
        isActive: brand.isActive ?? true,
      });
      setLogoPreview(brand.logo || '');
    } else {
      setFormData({
        name: '',
        logo: undefined,
        country: '',
        website: '',
        isActive: true,
      });
      setLogoPreview('');
    }
  }, [brand]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.logo && !brand?.logo) {
      alert('Please upload a logo.');
      return;
    }

    // Validate website URL
    if (formData.website && !formData.website.match(/^https?:\/\/.+/)) {
      alert('Website must be a valid URL starting with http:// or https://');
      return;
    }

    const data = new FormData();
    data.append('name', formData.name);
    data.append('country', formData.country);
    data.append('website', formData.website);
    data.append('isActive', String(formData.isActive));

    if (formData.logo) {
      data.append('logo', formData.logo); // only send uploaded file
    }

    onSubmit(data);
    onOpenChange(false);

    setFormData({ name: '', logo: undefined, country: '', website: '', isActive: true });
    setLogoPreview('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
      setFormData({ ...formData, logo: file });
    }
  };

  const removeLogo = () => {
    setLogoPreview('');
    setFormData({ ...formData, logo: undefined });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{brand ? 'Edit Brand' : 'Create New Brand'}</DialogTitle>
          <DialogDescription>
            {brand ? 'Update the brand information below' : 'Add a new brand to your catalog'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="col-span-3"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="logo" className="text-right mt-2">Logo</Label>
              <div className="col-span-3 space-y-2">
                {logoPreview ? (
                  <div className="relative w-32 h-32 border rounded-lg p-2 bg-white">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-full h-full object-contain"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={removeLogo}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <label className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                    <Upload className="h-8 w-8 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-2">Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      required={!brand?.logo} // require upload if no existing logo
                    />
                  </label>
                )}

                { !logoPreview && brand?.logo && (
                  <div className="text-sm text-gray-500">
                    Current logo: <a href={brand.logo} target="_blank">{brand.logo}</a>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="country" className="text-right">Country</Label>
              <Input
                id="country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="col-span-3"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="website" className="text-right">Website</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="col-span-3"
                placeholder="https://example.com"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="isActive" className="text-right">Active</Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{brand ? 'Update' : 'Create'} Brand</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
