"use client";

import { useState } from "react";
import { AdminPreviewLoading } from "@/components/admin/AdminRouteLoading";
import { cn } from "@/lib/utils";

export function LivePreviewFrame({
  src,
  title,
  className,
  iframeClassName,
  lazy,
}: {
  src: string;
  title: string;
  className?: string;
  iframeClassName?: string;
  lazy?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-[#111111]", className)}>
      {loaded ? null : <AdminPreviewLoading />}
      <iframe
        src={src}
        title={title}
        tabIndex={-1}
        loading={lazy ? "lazy" : undefined}
        onLoad={() => setLoaded(true)}
        className={cn("border-0 bg-[#111111]", iframeClassName)}
      />
    </div>
  );
}
