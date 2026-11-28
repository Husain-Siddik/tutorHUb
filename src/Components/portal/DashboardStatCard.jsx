import { Link } from "react-router";

export default function DashboardStatCard({
  title,
  value,
  icon,
  subtitle,
  badge,
  variant = "primary",
  linkTo,
  linkText,
}) {
  const getVariantClasses = () => {
    switch (variant) {
      case "primary":
        return {
          val: "text-primary",
          iconBg: "bg-primary/10 text-primary",
        };
      case "warning":
        return {
          val: "text-warning",
          iconBg: "bg-warning/10 text-warning",
        };
      case "info":
        return {
          val: "text-info",
          iconBg: "bg-info/10 text-info",
        };
      case "success":
        return {
          val: "text-success",
          iconBg: "bg-success/10 text-success",
        };
      default:
        return {
          val: "text-base-content",
          iconBg: "bg-base-200 text-base-content/80",
        };
    }
  };

  const { val, iconBg } = getVariantClasses();

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-base-content/60 truncate">
            {title}
          </p>
          {icon && (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${iconBg}`}
            >
              {icon}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${val}`}>
            {value}
          </p>
          {badge && (
            <span className="badge badge-sm badge-ghost font-semibold">
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="mt-1 text-xs text-base-content/60 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {linkTo && linkText && (
        <div className="mt-4 pt-3 border-t border-base-200">
          <Link
            to={linkTo}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:gap-1.5 transition-all"
          >
            {linkText} <span>→</span>
          </Link>
        </div>
      )}
    </div>
  );
}
