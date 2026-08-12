import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-sans font-medium transition-[transform,opacity,background-color,border-color] duration-150 ease-out active:not-disabled:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper/40",
  {
    variants: {
      variant: {
        primary:
          "bg-paper text-ink hover:bg-paper-dim rounded-md",
        ghost:
          "bg-transparent text-paper border border-border hover:bg-paper/10 rounded-md",
        ink: "bg-ink-soft text-paper border border-border-strong hover:bg-ink rounded-md",
        text: "bg-transparent text-muted hover:text-paper rounded-sm",
      },
      size: {
        default: "h-11 px-5 text-sm tracking-[0.28em]",
        lg: "h-12 px-9 text-base tracking-[0.42em]",
        sm: "h-9 px-3 text-xs tracking-[0.22em]",
        icon: "size-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
