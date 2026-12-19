export default function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-6 border-b-2 border-brand pb-3">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
    </div>
  );
}