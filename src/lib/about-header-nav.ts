import { LABELS, ROUTES } from "../config/constants.ts";
import type { StoreConfigDto } from "../types/api.ts";

export type AboutNavPosition = "AFTER_HOME" | "END";

export interface StoreNavLink {
  href: string;
  label: string;
}

export function resolveAboutHeaderNav(config: Pick<StoreConfigDto, "aboutNavAktif" | "aboutNavEtiket"> | null | undefined): StoreNavLink | null {
  if (!config?.aboutNavAktif) return null;
  const label = (config.aboutNavEtiket ?? "").trim() || LABELS.about;
  return { href: ROUTES.about, label };
}

export function resolveAboutNavPosition(raw?: string | null): AboutNavPosition {
  return raw === "END" ? "END" : "AFTER_HOME";
}

export function insertAboutNavLink(
  links: StoreNavLink[],
  about: StoreNavLink | null,
  position?: string | null,
): StoreNavLink[] {
  const withoutAbout = links.filter((link) => link.href !== ROUTES.about);
  if (!about) return withoutAbout;
  if (resolveAboutNavPosition(position) === "END") {
    return [...withoutAbout, about];
  }
  const homeIndex = withoutAbout.findIndex((link) => link.href === ROUTES.home);
  if (homeIndex < 0) {
    return [about, ...withoutAbout];
  }
  return [
    ...withoutAbout.slice(0, homeIndex + 1),
    about,
    ...withoutAbout.slice(homeIndex + 1),
  ];
}

export function overlayPreviewAboutNav(
  config: StoreConfigDto,
  aboutPage?: { ustMenuGoster?: boolean; menuEtiket?: string; menuKonum?: string } | null,
): StoreConfigDto {
  if (!aboutPage) return config;
  return {
    ...config,
    aboutNavAktif: aboutPage.ustMenuGoster === true,
    aboutNavEtiket: (aboutPage.menuEtiket ?? "").trim() || LABELS.about,
    aboutNavKonum: resolveAboutNavPosition(aboutPage.menuKonum),
  };
}
