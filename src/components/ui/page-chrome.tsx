import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageShellProps = {
  children: ReactNode;
  maxWidth?: "2xl" | "5xl";
  centered?: boolean;
  className?: string;
};

export function StaticBackground({ showGrid = true }: { showGrid?: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, color-mix(in oklab, var(--color-violet-600) 24%, transparent), transparent 58%)",
        }}
      />
      {showGrid ? (
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in oklab, var(--muted-foreground) 28%, transparent) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "radial-gradient(ellipse at top, black, transparent 78%)",
          }}
        />
      ) : null}
    </div>
  );
}

export function PageShell({
  children,
  maxWidth = "5xl",
  centered = false,
  className,
}: PageShellProps) {
  return (
    <div className="relative isolate min-h-screen">
      <StaticBackground />
      <main
        className={cn(
          "relative z-10 mx-auto w-full px-4 sm:px-6",
          maxWidth === "2xl" ? "max-w-2xl" : "max-w-5xl",
          centered
            ? "flex min-h-screen flex-col justify-center py-24"
            : "min-h-screen pb-16 pt-28 sm:pt-32",
          className
        )}
      >
        {children}
      </main>
    </div>
  );
}

type PageHeaderProps = {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

type SurfaceCardProps = {
  children: ReactNode;
  className?: string;
  clickable?: boolean;
};

export function SurfaceCard({
  children,
  className,
  clickable = false,
}: SurfaceCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card/85 text-card-foreground shadow-sm backdrop-blur-sm",
        clickable &&
          "transition-colors hover:border-violet-500/50 hover:bg-muted/70 motion-reduce:transition-none",
        className
      )}
    >
      {children}
    </div>
  );
}

type ActionButtonProps = React.ComponentProps<typeof Button>;

export function PrimaryButton({ className, ...props }: ActionButtonProps) {
  return (
    <Button
      className={cn(
        "border-violet-500/30 bg-violet-600 text-white shadow-sm shadow-violet-950/20 transition-colors hover:bg-violet-500 focus-visible:ring-violet-400 active:bg-violet-700 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}

export function SecondaryButton({ className, ...props }: ActionButtonProps) {
  return (
    <Button
      variant="outline"
      className={cn(
        "border-border bg-transparent text-foreground transition-colors hover:border-violet-500/40 hover:bg-muted focus-visible:ring-violet-400 active:bg-muted/70 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}
