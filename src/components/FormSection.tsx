import { ComponentChildren } from 'preact';

interface FormSectionProps {
  title: string;
  children: ComponentChildren;
  className?: string;
}

export function FormSection({ title, children, className = "" }: FormSectionProps) {
  return (
    <div className={className}>
      <h4 className="text-base font-semibold text-gray-700 mb-4">{title}</h4>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}