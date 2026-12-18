import { Link, Navigate, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { categoryBySlug } from '../registry/categories';
import { toolsByCategory } from '../registry/tools';
import ToolCard from '../components/ToolCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const category = slug ? categoryBySlug(slug) : undefined;
  if (!category) return <Navigate to="/" replace />;
  const Icon = category.icon;
  const tools = toolsByCategory(category.id);
  return (
    <div>
      <nav className="mb-5 flex items-center gap-1 text-sm opacity-70" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-violet-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-semibold opacity-100">{category.name}</span>
      </nav>
      <div className="mb-8 flex items-start gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl" style={{ background: `${category.accent}22`, color: category.accent }}>
          <Icon className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{category.name}</h1>
          <p className="mt-1 opacity-70">{category.description} {tools.length} free tools, all running in your browser.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
      </div>
    </div>
  );
}
