import { headers } from "next/headers";
import {
  VITRIN_ACCENT_HEADER,
  VITRIN_PRIMARY_HEADER,
  VITRIN_SECONDARY_HEADER,
  VITRIN_TEMA_HEADER,
  parsePreviewHex,
  parsePreviewTheme,
  type VitrinPreview,
} from "@/lib/vitrin-preview";

export async function readVitrinPreview(): Promise<VitrinPreview> {
  const h = await headers();
  return {
    themeCode: parsePreviewTheme(h.get(VITRIN_TEMA_HEADER)),
    primary: parsePreviewHex(h.get(VITRIN_PRIMARY_HEADER)),
    secondary: parsePreviewHex(h.get(VITRIN_SECONDARY_HEADER)),
    accent: parsePreviewHex(h.get(VITRIN_ACCENT_HEADER)),
  };
}
