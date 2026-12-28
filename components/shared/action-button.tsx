"use client";

import Link from "next/link";
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  Share2,
  Star,
} from "lucide-react";
import { cn } from "@/src/lib/utils";

export type ActionVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "outlineLight"
  | "ghost"
  | "dark"
  | "danger";

export type ActionSize = "sm" | "md" | "lg" | "icon";

export type ActionProps = {
  variant?: ActionVariant;
  size?: ActionSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  arrow?: boolean;
  loading?: boolean;
  success?: boolean;
  error?: boolean;
  magnetic?: boolean;
  ripple?: boolean;
  shine?: boolean;
  tooltip?: string;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
};

const variantClasses: Record<ActionVariant, string> = {
  primary: "ui-btn-primary",
  secondary: "ui-btn-secondary",
  outline: "ui-btn-outline",
  outlineLight: "ui-btn-outline-light",
  ghost: "ui-btn-ghost",
  dark: "ui-btn-dark",
  danger: "ui-btn-danger",
};

const sizeClasses: Record<ActionSize, string> = {
  sm: "h-9 gap-1.5 px-4 text-xs",
  md: "h-11 gap-2 px-5 text-[13px]",
  lg: "h-12 gap-2 px-6 text-sm sm:h-[52px] sm:px-7 sm:text-[15px]",
  icon: "h-9 w-9 gap-0 p-0 text-xs",
};

const baseClasses =
  "ui-btn inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spark-dark focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55";

type Ripple = { id: number; x: number; y: number; size: number };

function useRipple(enabled: boolean) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const spawn = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const id = (counter.current += 1);
      setRipples((current) => [
        ...current.slice(-2),
        {
          id,
          x: event.clientX - rect.left - size / 2,
          y: event.clientY - rect.top - size / 2,
          size,
        },
      ]);
      const timer = window.setTimeout(() => {
        setRipples((current) => current.filter((item) => item.id !== id));
      }, 680);
      timers.current.push(timer);
    },
    [enabled],
  );

  return { ripples, spawn };
}

function ActionInner({
  ripples,
  icon,
  iconRight,
  arrow,
  loading,
  success,
  error,
  children,
}: Pick<
  ActionProps,
  "icon" | "iconRight" | "arrow" | "loading" | "success" | "error" | "children"
> & { ripples: Ripple[] }) {
  const lead = loading ? (
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
  ) : success ? (
    <Check className="h-4 w-4" aria-hidden />
  ) : error ? (
    <AlertCircle className="h-4 w-4" aria-hidden />
  ) : icon ? (
    <span className="ui-btn-icon" aria-hidden>
      {icon}
    </span>
  ) : null;

  return (
    <>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="ui-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          aria-hidden
        />
      ))}
      {lead}
      {children}
      {arrow ? (
        <ArrowRight className="ui-btn-arrow h-4 w-4" aria-hidden />
      ) : iconRight ? (
        <span className="ui-btn-icon-right" aria-hidden>
          {iconRight}
        </span>
      ) : null}
    </>
  );
}

function useMagnetic(enabled: boolean) {
  const reduce = useReducedMotion() ?? false;
  const active = enabled && !reduce;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 18, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 280, damping: 18, mass: 0.35 });

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!active || event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      x.set(((event.clientX - rect.left) / rect.width - 0.5) * 10);
      y.set(((event.clientY - rect.top) / rect.height - 0.5) * 8);
    },
    [active, x, y],
  );

  const onPointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return { style: { x: sx, y: sy }, onPointerMove, onPointerLeave };
}

function MagneticShell({
  enabled,
  fullWidth,
  children,
}: {
  enabled: boolean;
  fullWidth: boolean;
  children: ReactNode;
}) {
  const magnetic = useMagnetic(enabled);
  if (!enabled) return <>{children}</>;
  return (
    <motion.div
      className={cn("inline-flex", fullWidth && "w-full")}
      style={magnetic.style}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
    >
      {children}
    </motion.div>
  );
}

function TooltipShell({
  label,
  fullWidth,
  children,
}: {
  label?: string;
  fullWidth: boolean;
  children: ReactNode;
}) {
  if (!label) return <>{children}</>;
  return (
    <span
      className={cn(
        "ui-tooltip-wrap",
        fullWidth ? "flex w-full" : "inline-flex",
      )}
    >
      {children}
      <span role="tooltip" className="ui-tooltip">
        {label}
      </span>
    </span>
  );
}

function withShells(
  node: ReactNode,
  { magnetic, tooltip, fullWidth }: { magnetic: boolean; tooltip?: string; fullWidth: boolean },
) {
  return (
    <TooltipShell label={tooltip} fullWidth={fullWidth}>
      <MagneticShell enabled={magnetic} fullWidth={fullWidth}>
        {node}
      </MagneticShell>
    </TooltipShell>
  );
}

export type ButtonProps = ActionProps &
  Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      icon,
      iconRight,
      arrow = false,
      loading = false,
      success = false,
      error = false,
      magnetic = false,
      ripple = true,
      shine = false,
      tooltip,
      fullWidth = false,
      className,
      children,
      disabled,
      type = "button",
      onPointerDown,
      ...rest
    },
    ref,
  ) {
    const { ripples, spawn } = useRipple(ripple && !disabled && !loading);

    const node = (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        data-state={success ? "success" : error ? "error" : undefined}
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          shine && "ui-btn-shine",
          error && "ui-shake",
          fullWidth && "w-full",
          className,
        )}
        onPointerDown={(event) => {
          spawn(event);
          onPointerDown?.(event);
        }}
        {...rest}
      >
        <ActionInner
          ripples={ripples}
          icon={icon}
          iconRight={iconRight}
          arrow={arrow}
          loading={loading}
          success={success}
          error={error}
        >
          {children}
        </ActionInner>
      </button>
    );

    return withShells(node, { magnetic, tooltip, fullWidth });
  },
);

export type ButtonLinkProps = ActionProps & {
  href: string;
  external?: boolean;
  target?: string;
  rel?: string;
  prefetch?: boolean;
  onClick?: ComponentPropsWithoutRef<"a">["onClick"];
  "aria-label"?: string;
  title?: string;
};

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  function ButtonLink(
    {
      href,
      external = false,
      target,
      rel,
      prefetch,
      onClick,
      variant = "primary",
      size = "md",
      icon,
      iconRight,
      arrow = false,
      loading = false,
      success = false,
      error = false,
      magnetic = false,
      ripple = true,
      shine = false,
      tooltip,
      fullWidth = false,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const { ripples, spawn } = useRipple(ripple && !loading);
    const isExternal = external || /^https?:\/\//i.test(href);
    const classNameValue = cn(
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      shine && "ui-btn-shine",
      error && "ui-shake",
      fullWidth && "w-full",
      className,
    );

    const content = (
      <ActionInner
        ripples={ripples}
        icon={icon}
        iconRight={iconRight}
        arrow={arrow}
        loading={loading}
        success={success}
        error={error}
      >
        {children}
      </ActionInner>
    );

    const node = isExternal ? (
      <a
        ref={ref}
        href={href}
        target={target ?? "_blank"}
        rel={rel ?? "noopener noreferrer"}
        onClick={onClick}
        className={classNameValue}
        onPointerDown={spawn}
        {...(rest as ComponentPropsWithoutRef<"a">)}
      >
        {content}
      </a>
    ) : (
      <Link
        ref={ref}
        href={href}
        prefetch={prefetch}
        target={target}
        rel={rel}
        onClick={onClick}
        className={classNameValue}
        onPointerDown={spawn}
        {...(rest as Omit<ComponentPropsWithoutRef<"a">, "href">)}
      >
        {content}
      </Link>
    );

    return withShells(node, { magnetic, tooltip, fullWidth });
  },
);

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the legacy selection-based copy below.
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  tooltip,
  variant = "secondary",
  size = "sm",
  iconOnly = false,
  className,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  tooltip?: string;
  variant?: ActionVariant;
  size?: Exclude<ActionSize, "icon">;
  iconOnly?: boolean;
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy() {
    const ok = await copyToClipboard(value);
    setStatus(ok ? "copied" : "error");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1900);
  }

  const visibleLabel = status === "copied" ? copiedLabel : label;

  return (
    <Button
      variant={variant}
      size={iconOnly ? "icon" : size}
      onClick={handleCopy}
      success={status === "copied"}
      error={status === "error"}
      icon={<Copy className="h-3.5 w-3.5" />}
      tooltip={tooltip ?? label}
      aria-label={iconOnly ? visibleLabel : undefined}
      className={className}
    >
      {iconOnly ? (
        <span className="sr-only">{visibleLabel}</span>
      ) : (
        visibleLabel
      )}
    </Button>
  );
}

export function ShareButton({
  url,
  title,
  text,
  label = "Share",
  sharedLabel = "Shared",
  copiedLabel = "Link copied",
  tooltip,
  variant = "secondary",
  size = "sm",
  iconOnly = false,
  className,
}: {
  url?: string;
  title?: string;
  text?: string;
  label?: string;
  sharedLabel?: string;
  copiedLabel?: string;
  tooltip?: string;
  variant?: ActionVariant;
  size?: Exclude<ActionSize, "icon">;
  iconOnly?: boolean;
  className?: string;
}) {
  const [status, setStatus] = useState<
    "idle" | "shared" | "copied" | "error"
  >("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleShare() {
    const resolvedUrl =
      url ?? (typeof window !== "undefined" ? window.location.href : "");
    const shareData = {
      title: title ?? (typeof document !== "undefined" ? document.title : ""),
      text,
      url: resolvedUrl,
    };

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share(shareData);
        setStatus("shared");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setStatus("idle"), 1900);
        return;
      } catch (error) {
        if ((error as DOMException | undefined)?.name === "AbortError") return;
      }
    }

    const ok = await copyToClipboard(resolvedUrl);
    setStatus(ok ? "copied" : "error");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1900);
  }

  const visibleLabel =
    status === "shared"
      ? sharedLabel
      : status === "copied"
        ? copiedLabel
        : status === "error"
          ? "Could not share"
          : label;

  return (
    <Button
      variant={variant}
      size={iconOnly ? "icon" : size}
      onClick={handleShare}
      success={status === "shared" || status === "copied"}
      error={status === "error"}
      icon={<Share2 className="h-3.5 w-3.5" />}
      tooltip={tooltip ?? label}
      aria-label={iconOnly ? visibleLabel : undefined}
      className={className}
    >
      {iconOnly ? (
        <span className="sr-only">{visibleLabel}</span>
      ) : (
        visibleLabel
      )}
    </Button>
  );
}

export function LikeButton({
  active,
  onToggle,
  label,
  activeLabel,
  variant = "ghost",
  size = "icon",
  className,
}: {
  active: boolean;
  onToggle: () => void;
  label: string;
  activeLabel?: string;
  variant?: ActionVariant;
  size?: ActionSize;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [burstKey, setBurstKey] = useState(0);
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  useEffect(() => {
    if (!burstKey) return;
    const timer = window.setTimeout(() => setBurstKey(0), 640);
    return () => window.clearTimeout(timer);
  }, [burstKey]);

  const particles = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;
        return {
          x: Math.round(Math.cos(angle) * 16),
          y: Math.round(Math.sin(angle) * 16),
          color: index % 2 === 0 ? "#FFC107" : "#F7B500",
        };
      }),
    [],
  );

  const accessibleLabel = active ? (activeLabel ?? label) : label;

  return (
    <span className="relative inline-flex">
      <Button
        variant={variant}
        size={size}
        onClick={() => {
          if (!active && !reduceRef.current) setBurstKey(Date.now());
          onToggle();
        }}
        aria-pressed={active}
        aria-label={accessibleLabel}
        tooltip={accessibleLabel}
        className={cn(
          active && "bg-spark-yellow/15 text-spark-dark",
          className,
        )}
        icon={
          <motion.span
            className="inline-flex"
            animate={
              active && !reduceMotion
                ? { scale: [1, 1.35, 0.9, 1], rotate: [0, -12, 8, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <Star
              className={cn("h-4 w-4", active && "fill-current text-spark-dark")}
            />
          </motion.span>
        }
      >
        {size !== "icon" ? (active ? "Saved" : label) : null}
      </Button>
      <AnimatePresence>
        {burstKey > 0 && !reduceMotion && (
          <motion.span
            key={burstKey}
            className="pointer-events-none absolute left-1/2 top-1/2 z-10"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden
          >
            {particles.map((particle, index) => (
              <motion.span
                key={index}
                className="absolute h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: particle.color }}
                initial={{ x: -3, y: -3, scale: 1, opacity: 1 }}
                animate={{
                  x: particle.x - 3,
                  y: particle.y - 3,
                  scale: 0,
                  opacity: 0,
                }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function PlayPauseButton({
  playing,
  onToggle,
  playLabel = "Play",
  pauseLabel = "Pause",
  tooltip,
  variant = "secondary",
  size = "sm",
  className,
}: {
  playing: boolean;
  onToggle: () => void;
  playLabel?: string;
  pauseLabel?: string;
  tooltip?: string;
  variant?: ActionVariant;
  size?: ActionSize;
  className?: string;
}) {
  const label = playing ? pauseLabel : playLabel;
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={tooltip ?? label}
      tooltip={tooltip ?? label}
      icon={
        playing ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="h-3.5 w-3.5 fill-current" />
        )
      }
      className={cn(
        playing && "border-spark-dark/50 bg-spark-yellow/20 text-ink",
        className,
      )}
    >
      {label}
    </Button>
  );
}

export function Stepper({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  format,
  className,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
  label: string;
  format?: (value: number) => string;
  className?: string;
}) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  return (
    <div
      className={cn(
        "ui-stepper inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white p-1",
        className,
      )}
      role="group"
      aria-label={label}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        icon={<Minus className="h-3 w-3" />}
        aria-label={`Decrease ${label}`}
        tooltip={`Decrease ${label}`}
        ripple={false}
        disabled={value <= min}
        onClick={() => onChange(clamp(value - step))}
      />
      <output
        className="min-w-[3.25rem] text-center text-[11px] font-semibold text-ink"
        aria-live="polite"
      >
        {format ? format(value) : value}
      </output>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        icon={<Plus className="h-3 w-3" />}
        aria-label={`Increase ${label}`}
        tooltip={`Increase ${label}`}
        ripple={false}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + step))}
      />
    </div>
  );
}

export { motion as actionMotion };
