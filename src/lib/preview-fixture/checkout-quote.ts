import type { StoreSiparisSonucDto } from "@/types/api";

/** Non-API checkout quote for dev previews only. */
export const PREVIEW_FIXTURE_CHECKOUT_QUOTE: StoreSiparisSonucDto = {
  toplam: 2849.9,
  araToplam: 2650,
  kargoTutar: 199.9,
  indirimTutar: 0,
  sepetKampanyaIndirimTutar: 0,
  ucretsizKargoLimiti: 3000,
  standartKargoUcreti: 199.9,
};