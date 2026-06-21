"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
}

export function Spinner({ className, size = "md", ...props }: SpinnerProps) {
  const sizeClass = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-6 w-6";
  return (
    <div
      className={cn("inline-block animate-spin rounded-full border-2 border-current border-t-transparent text-muted-foreground", sizeClass, className)}
      role="status"
      aria-label="Loading"
      {...props}
    />
  );
}
