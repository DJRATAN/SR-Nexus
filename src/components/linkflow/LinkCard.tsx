import { useState } from "react";
import { DynamicIcon } from "./DynamicIcon";
import { Link as LinkType, Category } from "@/lib/linkflow-storage";

interface LinkCardProps {
  link: LinkType;
  category?: Category;
}

function faviconFor(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return null;
  }
}

export function LinkCard({ link }: LinkCardProps) {
  const [failed, setFailed] = useState(false);
  const favicon = link.customIcon || (failed ? null : faviconFor(link.url));

  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className="cmd-tile" title={link.title}>
      <div className="cmd-tile-icon">
        {favicon ? (
          <img
            src={favicon}
            alt=""
            className="h-5 w-5 object-contain"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          <DynamicIcon name={link.icon || "globe"} className="h-4 w-4 text-brand-navy" />
        )}
      </div>
      <span className="cmd-tile-label">{link.title}</span>
    </a>
  );
}
