"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { resolveStoreMediaUrl } from "@/lib/media-url";

type MerchantLogoProps = {
  logoUrl?: string | null;
  title: string;
  className?: string;
  imageClassName?: string;
  textClassName?: string;
  priority?: boolean;
  /** Alt bilgide sayfa metni yerine footer semantiği. */
  tone?: "default" | "footer";
  /** Uzun mağaza adlarında iki satıra izin ver (fashion vb.). */
  multilineTitle?: boolean;
  imageStyle?: { height?: number | string; width?: string };
};

export function MerchantLogo({
  logoUrl,
  title,
  className,
  imageClassName,
  textClassName,
  priority,
  tone = "default",
  multilineTitle = false,
  imageStyle,
}: MerchantLogoProps) {
  const resolved = resolveStoreMediaUrl(logoUrl);
  const [failed, setFailed] = useState(false);

  if (!resolved || failed) {
    return (
      <span
        title={title}
        className={cn(
          "font-semibold tracking-tight",
          tone === "footer" ? "text-[hsl(var(--footer-fg))]" : "text-foreground",
          multilineTitle ? "line-clamp-2 whitespace-normal text-balance" : "truncate",
          textClassName ?? "text-lg leading-tight md:text-xl",
          className,
        )}
      >
        {title}
      </span>
    );
  }

  const useNative = resolved.startsWith("/api/");

  return (
    <span
      className={cn(
        "relative inline-flex max-w-[11rem] items-center md:max-w-[12rem]",
        multilineTitle && "max-w-[14rem] md:max-w-[18rem]",
        className,
      )}
    >
      {useNative ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolved}
          alt={title}
          className={cn("h-9 w-auto max-h-10 object-contain object-left", imageClassName)}
          style={imageStyle}
          onError={() => setFailed(true)}
        />
      ) : (
        <Image
          src={resolved}
          alt={title}
          width={160}
          height={40}
          className={cn("h-9 w-auto max-h-10 object-contain object-left", imageClassName)}
          style={imageStyle}
          priority={priority}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}