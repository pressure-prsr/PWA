import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { Course } from '@/types/database';

interface CourseCardProps {
  course: Course;
  categoryName?: string;
}

export function CourseCard({ course, categoryName }: CourseCardProps) {
  return (
    <Link to={`/courses/${course.slug}`} className="block group">
      <Card className="flex h-full flex-col justify-between transition-colors group-hover:border-primary">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={course.access_tier === 'premium' ? 'warning' : 'success'}>
              {course.access_tier === 'premium' ? 'Premium' : 'Gratis'}
            </Badge>
            <Badge>{course.difficulty}</Badge>
            {categoryName && <Badge variant="primary">{categoryName}</Badge>}
          </div>

          <h3 className="mt-3 text-base font-semibold text-foreground group-hover:text-primary">
            {course.title}
          </h3>
          {course.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted">{course.description}</p>
          )}
        </div>

        <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {course.estimated_minutes} menit
          </span>
          <span>{course.target_audience}</span>
        </div>
      </Card>
    </Link>
  );
}
