// components/ProductBrandSelect.tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useActiveBrands } from "@/hooks/useBrandMutation"; // We'll create this hook
import { Brand } from "@/lib/services/brandService"; // Import the Brand type

interface ProductBrandSelectProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  isLoading: boolean;
  allowAllOption?: boolean;
  className?: string;
}

export function ProductBrandSelect({
  label,
  value,
  onValueChange,
  isLoading,
  allowAllOption = false,
  className,
}: ProductBrandSelectProps) {
  const { data: brands = [], isLoading: brandsLoading } = useActiveBrands();

  return (
    <div className={className}>
      <Label htmlFor="brand">{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id="brand">
          <SelectValue placeholder="Select a brand" />
        </SelectTrigger>
        <SelectContent>
          {allowAllOption && (
            <SelectItem value="all">All Brands</SelectItem>
          )}
          {isLoading || brandsLoading ? (
            <SelectItem value="loading" disabled>Loading brands...</SelectItem>
          ) : (
            brands.map((brand: Brand) => (
              <SelectItem key={brand._id} value={brand._id}>
                {brand.name}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  );
}