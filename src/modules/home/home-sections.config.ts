export {
  DEFAULT_HOME_SECTIONS,
  resolveHomeSections,
  type HomeSectionsResolution,
} from "@/lib/home-sections";

import { resolveHomeSections } from "@/lib/home-sections";
import type { StoreConfigDto } from "@/types/api";

/** @deprecated `resolveHomeSections(config)` kullanın */
export function parseHomeSectionsFromConfig(configOrEkAyarlar?: StoreConfigDto | string) {
  if (typeof configOrEkAyarlar === "string") {
    return resolveHomeSections({
      firmaId: 0,
      firmaIsim: "",
      header: { ekAyarlar: configOrEkAyarlar },
    }).sections;
  }
  if (configOrEkAyarlar) {
    return resolveHomeSections(configOrEkAyarlar).sections;
  }
  return resolveHomeSections({ firmaId: 0, firmaIsim: "" }).sections;
}