import { Link } from 'react-router-dom';
import { FolderOpen } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { Category } from '@/types/database';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link to={`/explore/${category.slug}`} className="block group">
      <Card className="h-full transition-colors group-hover:border-primary">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FolderOpen className="h-5 w-5" />
          </div>
          {category.is_featured && <Badge variant="primary">Unggulan</Badge>}
        </div>
        <h3 className="mt-3 text-base font-semibold text-foreground group-hover:text-primary">
          {category.name}
        </h3>
        {category.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{category.description}</p>
        )}
      </Card>
    </Link>
  );
}
