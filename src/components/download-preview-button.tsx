"use client";

import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DownloadPreviewButton({ source, name, className }: { source: string; name: string; className?: string }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string>();

  const download = async () => {
    setDownloading(true);
    setError(undefined);
    try {
      const query = new URLSearchParams({ url: source, name });
      const response = await fetch(`/api/youcam/download?${query}`);
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error ?? "The preview could not be downloaded.");
      }
      const blob = await response.blob();
      const extension = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
      const safeName = name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "mirrorproof-preview";
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${safeName}.${extension}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (value) {
      setError(value instanceof Error ? value.message : "The preview could not be downloaded. Generate a fresh preview and try again.");
    } finally {
      setDownloading(false);
    }
  };

  return <div className={cn("min-w-0", className)}>
    <Button type="button" variant="outline" disabled={downloading} onClick={download} className="w-full">
      {downloading ? <LoaderCircle className="animate-spin" size={17}/> : <Download size={17}/>}
      {downloading ? "Preparing download" : "Download preview"}
    </Button>
    {error && <p role="alert" className="mt-2 max-w-sm text-xs leading-5 text-[var(--color-error)]">{error}</p>}
  </div>;
}
