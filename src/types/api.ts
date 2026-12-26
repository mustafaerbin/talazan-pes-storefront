export interface AppResponse<T> {
  status: number;
  data?: T;
  errorMessage?: string;
  infoMessage?: string;
}

export interface PageInfo {
  currentPage: number;
  totalPages: number;
  totalElements: number;
}

export interface AppPageResponse<T> extends AppResponse<T> {
  pageInfo?: PageInfo;
}

export interface FirmaWebsiteAyarDto {
  id?: number;
  firmaId?: number;
  firmaIsim?: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  aktifTemaKodu?: string;
  canonicalAktifTemaKodu?: string;
  /** Admin-only; public store config must not include this. */
  legacyTemaKodu?: boolean;
  /** @deprecated Public API no longer exposes raw legacy codes; client resolves via {@link aktifTemaKodu} + local aliases. */
  rawLegacyTemaKodu?: string | null;
  siteBaslik?: string;
  siteAciklama?: string;
  domain?: string;
  iletisimEmail?: string;
  iletisimTelefon?: string;
  iletisimAdres?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  whatsappNo?: string;
  mevcutKategorileriKullan?: string;
  vitrinKategoriKaynagi?: string;
  vitrinPlatform?: string;
}

export interface SiteHeaderDto {
  id?: number;
  firmaId?: number;
  logoUrl?: string;
  aramaAktif?: boolean;
  sepetAktif?: boolean;
  hesapAktif?: boolean;
  favoriAktif?: boolean;
  duyuruMetni?: string;
  ekAyarlar?: string;
}

export interface SiteFooterDto {
  id?: number;
  firmaId?: number;
  copyrightMetni?: string;
  kolonlar?: string;
  odemeLogolari?: string;
  ekAyarlar?: string;
}

export interface SiteSeoDto {
  id?: number;
  firmaId?: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImageUrl?: string;
  twitterHandle?: string;
  canonicalUrl?: string;
  robotsTxt?: string;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
}

export interface SiteMenuDto {
  id?: number;
  firmaId?: number;
  kod?: string;
  isim?: string;
  icerik?: string;
}

export interface SiteAnasayfaBolumDto {
  id?: number;
  firmaId?: number;
  bolumKodu?: string;
  baslik?: string;
  aktif?: boolean;
  siraNo?: number;
  ayarlar?: string;
}

export interface StoreConfigDto {
  firmaId: number;
  firmaIsim: string;
  ayarlar?: FirmaWebsiteAyarDto;
  aktifTemaKodu?: string;
  header?: SiteHeaderDto;
  footer?: SiteFooterDto;
  seo?: SiteSeoDto;
  menuler?: SiteMenuDto[];
  anasayfaBolumleri?: SiteAnasayfaBolumDto[];
  ucretsizKargoLimiti?: number;
  kargoUcreti?: number;
  paytrAktif?: boolean;
  aboutNavAktif?: boolean;
  aboutNavEtiket?: string;
  aboutNavKonum?: string;
}

export interface FirmaKategoriDto {
  id: number;
  firmaId?: number;
  firmaIsmi?: string;
  isim: string;
  slug?: string;
  /** Backend FirmaKategoriDto şu an göndermese de katalog sunumu için isteğe bağlı */
  aciklama?: string;
  parent?: FirmaKategoriDto;
}

export interface FirmaMarkaDto {
  id: number;
  firmaId?: number;
  isim: string;
  slug?: string;
}

export interface FirmaUrunDto {
  id: number;
  firmaId?: number;
  firmaIsim?: string;
  satisTutari?: number;
  listeTutari?: number;
  alisTutari?: number;
  paraBirimi?: string;
  kdvOrani?: number;
  isim: string;
  slug?: string;
  aciklama?: string;
  urunKodu?: string;
  barkodNo?: string;
  stokKodu?: string;
  stokMiktari?: number;
  stokBirimi?: string;
  durum?: string;
  resim?: string;
  resimler?: string[];
  firmaMarkaIsim?: string;
  firmaMarkaId?: number;
  firmaKategoriIsim?: string;
  firmaKategoriTamIsim?: string;
  firmaKategoriId?: number;
  beden?: string;
  renk?: string;
  varyantBilgisi?: string;
  varyantOzellikleri?: { ozellikIsim?: string; degerIsim?: string }[];
  grupKodu?: string;
  ortalamaPuan?: number;
  yorumSayisi?: number;
}

export interface SiteSayfaGorselDto {
  url?: string;
  websiteMediaId?: string;
  alt?: string;
}

export interface SiteSayfaDto {
  id?: number;
  firmaId?: number;
  slug: string;
  baslik: string;
  icerik?: string;
  metaTitle?: string;
  metaDescription?: string;
  yayinda?: boolean;
  ekAyarlar?: string;
  altBaslik?: string;
  kapakUrl?: string;
  kapakWebsiteMediaId?: string;
  duzen?: string;
  hikayeAktif?: boolean;
  hikayeIcerik?: string;
  misyonAktif?: boolean;
  misyonIcerik?: string;
  vizyonAktif?: boolean;
  vizyonIcerik?: string;
  ekGorseller?: SiteSayfaGorselDto[];
  ustMenuGoster?: boolean;
  menuEtiket?: string;
  menuKonum?: string;
}

export interface SiteMusteriRegisterDto {
  firmaId: number;
  email: string;
  parola: string;
  ad: string;
  soyad: string;
  telefon?: string;
}

export interface SiteMusteriLoginDto {
  firmaId: number;
  email: string;
  parola: string;
}

export interface SiteMusteriAuthResponseDto {
  accessToken: string;
  refreshToken: string;
  musteriId: number;
  firmaId: number;
  email: string;
  ad: string;
  soyad: string;
}

export interface SiteMusteriDto {
  id?: number;
  firmaId?: number;
  email?: string;
  ad?: string;
  soyad?: string;
  telefon?: string;
}

export interface SiteMusteriAdresDto {
  id?: number;
  musteriId?: number;
  firmaId?: number;
  baslik?: string;
  ad?: string;
  soyad?: string;
  telefon?: string;
  il?: string;
  ilce?: string;
  mahalle?: string;
  adresSatiri?: string;
  postaKodu?: string;
  varsayilan?: boolean;
}

export interface FirmaSiparisUrunDto {
  id?: number;
  firmaSiparisId?: number;
  firmaUrunId: number;
  adet: number;
  urunIsim?: string;
  urunKodu?: string;
  stokKodu?: string;
  tutar?: number;
  indirimTutar?: number;
  satisTutar?: number;
  barkodNo?: string;
  resim?: string;
  kdvOrani?: number;
  varyantBilgisi?: string;
}

export interface FirmaSiparisAdresDto {
  id?: number;
  firmaSiparisId?: number;
  isim?: string;
  soyisim?: string;
  adres?: string;
  fulladres?: string;
  il?: string;
  ilce?: string;
  mahalle?: string;
  postaKodu?: string;
  mail?: string;
  telefon?: string;
  adresTipi?: string;
  vergiDairesi?: string;
}

export interface FirmaSiparisDto {
  id?: number;
  firmaIsim?: string;
  firmaId: number;
  siparisNo?: string;
  musteriAdi?: string;
  musteriSoyadi?: string;
  musteriTc?: string;
  musteriAdiSoyadi?: string;
  tutar?: number;
  indirimTutar?: number;
  satisTutar?: number;
  siparisDurum?: string;
  siparisFaturaDurum?: string;
  faturaLink?: string;
  siparisTarihi?: string;
  kargoFirmasi?: string;
  kargoTakipKodu?: string;
  platform?: string;
  firmaSiparisUrunDtoList?: FirmaSiparisUrunDto[];
  adresBilgileri?: FirmaSiparisAdresDto;
  faturaAdresi?: FirmaSiparisAdresDto;
  odemeYontemi?: string;
  istemAnahtari?: string;
  faturaTipi?: string;
  sirketUnvani?: string;
  vergiNo?: string;
}

export interface ProductFilters {
  kategoriId?: number;
  markaId?: number;
  arama?: string;
  minFiyat?: number;
  maxFiyat?: number;
  stoktaVar?: boolean;
  siralama?: string;
  page?: number;
  size?: number;
}

export interface CartItem {
  urunId: number;
  isim: string;
  slug?: string;
  resim?: string;
  birimFiyat: number;
  adet: number;
  stokMiktari?: number;
  listeTutari?: number;
  renk?: string;
  beden?: string;
}

export interface StoreSiparisKalemDto {
  firmaUrunId?: number;
  urunIsim?: string;
  varyantBilgisi?: string;
  resim?: string;
  slug?: string;
  adet?: number;
  birimFiyat?: number;
  tutar?: number;
  indirimTutar?: number;
}

export interface StoreSiparisSonucDto {
  id?: number;
  siparisNo?: string;
  siparisDurum?: string;
  odemeYontemi?: string;
  odemeDurum?: string;
  odendi?: boolean;
  araToplam?: number;
  indirimTutar?: number;
  sepetKampanyaIndirimTutar?: number;
  kargoTutar?: number;
  toplam?: number;
  ucretsizKargoLimiti?: number;
  standartKargoUcreti?: number;
  ucretsizKargo?: boolean;
  takipToken?: string;
  musteriAdi?: string;
  musteriSoyadi?: string;
  email?: string;
  telefon?: string;
  teslimatAdres?: string;
  faturaAdres?: string;
  fiyatGuncellendi?: boolean;
  uyari?: string;
  paytrIframeToken?: string;
  paytrIframeUrl?: string;
  paytrOdemeBeklemede?: boolean;
  kalemler?: StoreSiparisKalemDto[];
}

export interface LocalOrder {
  siparisNo: string;
  tarih: string;
  tutar: number;
  urunSayisi: number;
  durum: string;
  siparisDurum?: string;
  kalemler?: StoreSiparisKalemDto[];
}

export type ThemeCode =
  | "minimal"
  | "modern"
  | "fashion"
  | "electronics"
  | "cosmetics"
  | "mega-market"
  | "studio"
  | "sidebar"
  | "tech-hub"
  | "boutique";

export type HomeSectionType =
  | "hero"
  | "featured"
  | "categories"
  | "brands"
  | "banner"
  | "newsletter"
  | "product_carousel"
  | "features"
  | "promotion"
  | "reviews"
  | "image_text"
  | "announcement"
  | "spacer"
  | "divider"
  | "faq"
  | "process_steps"
  | "heading"
  | "rich_text"
  | "single_image"
  | "button"
  | "button_group"
  | "info_box"
  | "video"
  | "photo_gallery";

export type ProductCarouselSource =
  | "featured"
  | "new_arrivals"
  | "best_sellers"
  | "discounted"
  | "trending"
  | "recommended"
  | "flash_sale"
  | "category"
  | "manual";

export interface HeroSlide {
  baslik: string;
  altBaslik?: string;
  ctaMetin?: string;
  ctaUrl?: string;
  ikinciCtaMetin?: string;
  ikinciCtaUrl?: string;
  resimUrl?: string;
  mobileResimUrl?: string;
  websiteMediaId?: string;
  mobileWebsiteMediaId?: string;
  altText?: string;
  arkaPlan?: string;
}

export interface PromotionCard {
  baslik: string;
  altBaslik?: string;
  ctaMetin?: string;
  url?: string;
  resimUrl?: string;
  mobileResimUrl?: string;
  websiteMediaId?: string;
  mobileWebsiteMediaId?: string;
  altText?: string;
  gradient?: string;
}

export interface TrustItem {
  baslik: string;
  aciklama?: string;
}

export interface CategoryCover {
  categoryId: number;
  resimUrl?: string;
  websiteMediaId?: string;
}

export interface HomeSection {
  id: string;
  type: HomeSectionType;
  baslik?: string;
  altBaslik?: string;
  aktif: boolean;
  siraNo: number;
  ayarlar?: {
    source?: ProductCarouselSource | "homepage" | "site_sss";
    limit?: number;
    slides?: HeroSlide[];
    campaigns?: PromotionCard[];
    promotions?: PromotionCard[];
    [key: string]: unknown;
  };
}

export interface HomeProductPools {
  featured: FirmaUrunDto[];
  newArrivals: FirmaUrunDto[];
  bestSellers: FirmaUrunDto[];
  discounted: FirmaUrunDto[];
  trending: FirmaUrunDto[];
  recommended: FirmaUrunDto[];
  flashSale: FirmaUrunDto[];
}

export interface FooterColumn {
  baslik: string;
  linkler: { etiket: string; url: string }[];
}

export interface StoreUrunSoruDto {
  id: number;
  musteriAdi?: string;
  soru?: string;
  cevap?: string;
  soruTarihi?: string;
  cevapTarihi?: string;
  cevaplandi?: boolean;
}

export interface StoreUrunSoruOlusturDto {
  firmaId: number;
  soru: string;
  musteriAdi?: string;
  musteriEmail?: string;
}

export interface StoreUrunYorumDto {
  id: number;
  musteriAdi?: string;
  puan?: number;
  baslik?: string;
  yorum?: string;
  createDate?: string;
  saticiCevap?: string;
  faydaliSayisi?: number;
}

export interface StoreUrunYorumOlusturDto {
  firmaId: number;
  puan: number;
  baslik?: string;
  yorum: string;
}

export interface StoreUrunYorumOzetDto {
  ortalamaPuan?: number;
  yorumSayisi?: number;
  dagilim?: number[];
  yorumlar?: StoreUrunYorumDto[];
  yorumYazabilir?: boolean;
  yorumYazmaNedeni?: "GIRIS_GEREKLI" | "SATIN_ALMA_YOK" | "BEKLEMEDE" | "YAZILDI" | string;
}

export interface StoreHomepageYorumDto extends StoreUrunYorumDto {
  urunId?: number;
  urunIsim?: string;
  urunSlug?: string;
}

export interface HomepageSectionData {
  reviews: StoreHomepageYorumDto[];
  productsBySection: Record<string, FirmaUrunDto[]>;
}
