import { useState } from 'react';
import { Brand } from '@/types/brand';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Pencil, 
  Trash2, 
  ExternalLink,
  Plus,
  MoreHorizontal,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';

interface BrandTableProps {
  brands: Brand[];
  loading?: boolean;
  onEdit?: (brand: Brand) => void;
  onDelete?: (id: string) => void;
  onBulkAction?: (ids: string[], action: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

export function BrandTable({
  brands,
  loading = false,
  onEdit,
  onDelete,
  onBulkAction,
  showActions = true,
  compact = false,
}: BrandTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(brands.map(b => b._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(sid => sid !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      {selectedIds.length > 0 && onBulkAction && (
        <div className="flex items-center gap-4 p-4 border-b bg-secondary/20">
          <span className="text-sm text-muted-foreground">
            {selectedIds.length} brand(s) selected
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onBulkAction(selectedIds, 'activate')}
          >
            Activate Selected
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onBulkAction(selectedIds, 'deactivate')}
          >
            Deactivate Selected
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onBulkAction(selectedIds, 'delete')}
          >
            Delete Selected
          </Button>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            {showActions && !compact && (
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedIds.length === brands.length && brands.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
            )}
            <TableHead className="w-16">Logo</TableHead>
            <TableHead>Name</TableHead>
            {!compact && (
              <>
                <TableHead>Country</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Website</TableHead>
              </>
            )}
            <TableHead>Status</TableHead>
            {!compact && <TableHead>Created</TableHead>}
            {showActions && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {brands.map((brand) => (
            <TableRow key={brand._id}>
              {showActions && !compact && (
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(brand._id)}
                    onCheckedChange={(checked) => handleSelectOne(brand._id, checked as boolean)}
                  />
                </TableCell>
              )}
              <TableCell>
                <div className="h-10 w-10 rounded-lg bg-white border p-1 flex items-center justify-center">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-xs text-muted-foreground">No logo</div>
                  )}
                </div>
              </TableCell>
              <TableCell className="font-medium">{brand.name}</TableCell>
              {!compact && (
                <>
                  <TableCell>{brand.country || 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {brand.productCount || 0} products
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {brand.website ? (
                      <a
                        href={brand.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        Visit
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                </>
              )}
              <TableCell>
                <Badge 
                  variant={brand.isActive ? 'default' : 'secondary'}
                  className={brand.isActive ? 'bg-success text-primary-foreground' : ''}
                >
                  {brand.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              {!compact && (
                <TableCell className="text-muted-foreground">
                  {brand.createdAt ? format(new Date(brand.createdAt), 'MMM d, yyyy') : 'N/A'}
                </TableCell>
              )}
              {showActions && (
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onEdit?.(brand)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete?.(brand._id)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}