import { Link, useParams } from 'react-router-dom';
import { toolBySlug } from '../registry/tools';
import ToolShell from '../components/ToolShell';

export default function ToolPage() {
  const { slug } = useParams();
  const tool = slug ? toolBySlug(slug) : undefined;
  if (!tool) {
    return (
      <div className="panel py-14 text-center">
        <h1 className="text-2xl font-extrabold">Tool not found</h1>
        <p className="mt-2 opacity-70">That tool does not exist (yet). Browse the full directory instead.</p>
        <Link to="/" className="btn-primary mt-5">Browse all tools</Link>
      </div>
    );
  }
  return <ToolShell key={tool.slug} tool={tool} />;
}
