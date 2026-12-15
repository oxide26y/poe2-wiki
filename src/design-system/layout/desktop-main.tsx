import * as React from "react";
import { cn } from "@/lib/utils";

export type DesktopMainMaxWidth = "fluid" | "2560" | "1920" | "1440";

export interface DesktopMainProps extends React.HTMLAttributes<HTMLElement> {
  maxWidth?: DesktopMainMaxWidth;
  padded?: boolean;
  children: React.ReactNode;
}

const MAX_WIDTH_CLASS: Record<DesktopMainMaxWidth, string> = {
  fluid: "max-w-full",
  "2560": "max-w-[2560px]",
  "1920": "max-w-[1920px]",
  "1440": "max-w-[1440px]",
};

/** LAYOUT-007: Fluid Web PC primary stage supporting 1024px–2560px+ viewports without horizontal overflow. */
export function DesktopMain({
  id = "main-content",
  maxWidth = "2560",
  padded = true,
  className,
  children,
  ...rest
}: DesktopMainProps) {
  return (
    <main
      id={id}
      tabIndex={-1}
      className={cn(
        "min-w-0 flex-1 overflow-x-clip bg-[var(--ds-bg-base)] text-[var(--ds-text-primary)] outline-none",
        className
      )}
      {...rest}
    >
      <div
        className={cn(
          "mx-auto w-full min-w-0",
          MAX_WIDTH_CLASS[maxWidth],
          padded ? "px-4 py-4 md:px-6 md:py-5 lg:px-8 lg:py-6" : ""
        )}
      >
        {children}
      </div>
    </main>
  );
}
