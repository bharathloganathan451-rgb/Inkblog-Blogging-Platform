import { FileText } from 'lucide-react';

export default function EmptyState({
  icon: Icon = FileText,
  title = 'Nothing here yet',
  description = 'No matching content was found.',
  action = null,
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-slate-500">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-serif text-xl font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
