import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3bc8e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111112] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#d3bc8e] text-[#111112] font-semibold hover:bg-[#e6d2aa]",
        secondary: "bg-[#242630] text-zinc-100 hover:bg-[#2f3240]",
        outline:
          "border border-white/15 bg-[#17171c]/80 text-zinc-100 hover:border-[#d3bc8e]/50 hover:bg-[#242630] hover:text-[#e6d2aa]",
        ghost: "text-zinc-300 hover:bg-white/10 hover:text-zinc-50",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

/** Accessible button component aligned with shadcn/ui conventions. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
    );
  }
);

Button.displayName = "Button";

export { buttonVariants };
