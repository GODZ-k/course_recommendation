import Link from 'next/link';
import type { Course } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, Building2, CalendarDays, DollarSign, Globe } from 'lucide-react';

interface CourseCardProps {
  isRecommended?: boolean;
  course: Course;
}

export default function CourseCard({ course , isRecommended=false }: CourseCardProps) {
  console.log("df",course)
  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
    
      {isRecommended && (
        <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-medium">
          AI Recommended
        </div>
      )}
      <CardHeader>
        <CardTitle className="font-headline text-xl leading-tight">
          <div className="hover:text-accent transition-colors">
            {course.title}
          </div>
        </CardTitle>
        <CardDescription className="flex items-center gap-2 pt-1">
           {course.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {course.overviewDescription}
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{course.instructor}</Badge>
          <Badge variant="secondary">{course.duration}</Badge>
          <Badge variant="secondary">{course.category}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
