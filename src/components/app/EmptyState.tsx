import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface-1 p-10 md:p-14 text-center">
      <div className="mx-auto grid place-items-center h-12 w-12 rounded-2xl border border-white/10 bg-white/[0.03]">
        {icon}
      </div>
      <h3 className="mt-5 text-[20px] tracking-tight font-extrabold text-cream">{title}</h3>
      <p className="mt-2 text-sm text-gray-400 max-w-md mx-auto">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        {eyebrow && (
          <div className="text-[11px] uppercase tracking-[0.22em] text-cream-dim">{eyebrow}</div>
        )}
        <h1 className="mt-2 text-[28px] md:text-[34px] leading-tight tracking-[-0.02em] font-extrabold text-cream">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm text-gray-400 max-w-xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
