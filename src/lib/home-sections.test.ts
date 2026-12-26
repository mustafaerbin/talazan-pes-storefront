import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_HOME_SECTIONS,
  mapApiHomeSection,
  mapBolumKoduToType,
  resolveHomeSections,
} from "./home-sections.ts";
import type { StoreConfigDto } from "../types/api.ts";

function baseConfig(overrides: Partial<StoreConfigDto> = {}): StoreConfigDto {
  return {
    firmaId: 1,
    firmaIsim: "Test Mağaza",
    ...overrides,
  };
}

test("bolum kodu eşlemesi bilinen tipleri çözümler", () => {
  assert.equal(mapBolumKoduToType("hero"), "hero");
  assert.equal(mapBolumKoduToType("URUN_KARUSEL"), "product_carousel");
  assert.equal(mapBolumKoduToType("markalar"), "brands");
  assert.equal(mapBolumKoduToType("bilinmeyen"), null);
});

test("API bölümü HomeSection'a dönüşür", () => {
  const section = mapApiHomeSection({
    id: 9,
    bolumKodu: "hero",
    baslik: "Karşılama",
    aktif: true,
    siraNo: 2,
    ayarlar: JSON.stringify({ source: "featured", limit: 4 }),
  });
  assert.ok(section);
  assert.equal(section!.type, "hero");
  assert.equal(section!.id, "9");
  assert.equal(section!.ayarlar?.limit, 4);
});

test("altBaslik ayarlar JSON içinden okunur", () => {
  const section = mapApiHomeSection({
    bolumKodu: "product_carousel",
    aktif: true,
    siraNo: 1,
    ayarlar: JSON.stringify({ source: "new_arrivals", altBaslik: "Seçkiden" }),
  });
  assert.equal(section?.altBaslik, "Seçkiden");
});

test("boş anasayfaBolumleri varsayılanları geri yüklemez", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [],
    }),
  );
  assert.equal(result.explicitlyEmpty, true);
  assert.deepEqual(result.sections, []);
  assert.equal(result.source, "api");
});

test("API bölümleri legacy ayarlardan önce gelir", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [{ bolumKodu: "newsletter", aktif: true, siraNo: 1 }],
      header: {
        ekAyarlar: JSON.stringify({
          anasayfaBolumleri: [{ id: "legacy", type: "hero", aktif: true, siraNo: 1 }],
        }),
      },
    }),
  );
  assert.equal(result.sections.length, 1);
  assert.equal(result.sections[0]?.type, "newsletter");
  assert.equal(result.source, "api");
});

test("yapılandırma yoksa varsayılan bölümler", () => {
  const result = resolveHomeSections(baseConfig());
  assert.equal(result.source, "default");
  assert.deepEqual(result.sections.map((s) => s.type), DEFAULT_HOME_SECTIONS.map((s) => s.type));
});

test("legacy boş dizi bilinçli boş sayılır", () => {
  const result = resolveHomeSections(
    baseConfig({
      header: { ekAyarlar: JSON.stringify({ anasayfaBolumleri: [] }) },
    }),
  );
  assert.equal(result.explicitlyEmpty, true);
  assert.equal(result.source, "legacy");
});

test("aktif olmayan bölümler çözülür ancak filtre UI tarafında yapılır", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [
        { bolumKodu: "hero", aktif: false, siraNo: 1 },
        { bolumKodu: "newsletter", aktif: true, siraNo: 2 },
      ],
    }),
  );
  assert.equal(result.sections.length, 2);
  assert.equal(result.sections[0]?.aktif, false);
});

test("yeni bölüm kodları çözülür", () => {
  assert.equal(mapBolumKoduToType("reviews"), "reviews");
  assert.equal(mapBolumKoduToType("image_text"), "image_text");
  assert.equal(mapBolumKoduToType("spacer"), "spacer");
  assert.equal(mapBolumKoduToType("faq"), "faq");
  assert.equal(mapBolumKoduToType("sss"), "faq");
  assert.equal(mapBolumKoduToType("process_steps"), "process_steps");
  assert.equal(mapBolumKoduToType("dort-adim"), "process_steps");
});

test("bilinmeyen bolum kodu atlanır", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [
        { bolumKodu: "unknown_block", aktif: true, siraNo: 1 },
        { bolumKodu: "hero", aktif: true, siraNo: 2 },
      ],
    }),
  );
  assert.equal(result.sections.length, 1);
  assert.equal(result.sections[0]?.type, "hero");
});

test("sıra numarasına göre sıralanır", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [
        { bolumKodu: "features", siraNo: 3, aktif: true },
        { bolumKodu: "hero", siraNo: 1, aktif: true },
      ],
    }),
  );
  assert.deepEqual(result.sections.map((s) => s.type), ["hero", "features"]);
});

test("bozuk legacy JSON varsayılana düşmez", () => {
  const result = resolveHomeSections(
    baseConfig({
      header: { ekAyarlar: "{ invalid" },
    }),
  );
  assert.equal(result.source, "default");
});

test("aynı tipte birden fazla bölüm desteklenir", () => {
  const result = resolveHomeSections(
    baseConfig({
      anasayfaBolumleri: [
        { bolumKodu: "product_carousel", baslik: "A", siraNo: 1, aktif: true },
        { bolumKodu: "product_carousel", baslik: "B", siraNo: 2, aktif: true },
      ],
    }),
  );
  assert.equal(result.sections.length, 2);
  assert.equal(result.sections[0]?.baslik, "A");
  assert.notEqual(result.sections[0]?.id, result.sections[1]?.id);
});