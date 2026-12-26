import assert from "node:assert/strict";
import test from "node:test";
import { ROUTES } from "../config/constants.ts";
import {
  insertAboutNavLink,
  overlayPreviewAboutNav,
  resolveAboutHeaderNav,
} from "./about-header-nav.ts";

const core = [
  { href: ROUTES.home, label: "Ana Sayfa" },
  { href: ROUTES.search, label: "Tüm Ürünler" },
  { href: "/ara?liste=indirimli", label: "İndirimli Ürünler" },
];

test("header about link stays hidden unless published config enables it", () => {
  assert.equal(resolveAboutHeaderNav(null), null);
  assert.equal(resolveAboutHeaderNav({ aboutNavAktif: false, aboutNavEtiket: "Biz" }), null);
  assert.deepEqual(resolveAboutHeaderNav({ aboutNavAktif: true, aboutNavEtiket: "  Biz Kimiz  " }), {
    href: ROUTES.about,
    label: "Biz Kimiz",
  });
});

test("about link inserts after home or at the end without duplicates", () => {
  const about = { href: ROUTES.about, label: "Hakkımızda" };
  assert.deepEqual(
    insertAboutNavLink(core, about, "AFTER_HOME").map((link) => link.href),
    [ROUTES.home, ROUTES.about, ROUTES.search, "/ara?liste=indirimli"],
  );
  assert.deepEqual(
    insertAboutNavLink(core, about, "END").map((link) => link.href),
    [ROUTES.home, ROUTES.search, "/ara?liste=indirimli", ROUTES.about],
  );
  const already = insertAboutNavLink([...core, about], about, "AFTER_HOME");
  assert.equal(already.filter((link) => link.href === ROUTES.about).length, 1);
  assert.deepEqual(insertAboutNavLink(core, null, "END"), core);
});

test("preview overlay uses draft menu settings without mutating published config", () => {
  const published = {
    firmaId: 1,
    firmaIsim: "Demo",
    aboutNavAktif: false,
    aboutNavEtiket: "Hakkımızda",
    aboutNavKonum: "AFTER_HOME",
  };
  const preview = overlayPreviewAboutNav(published, {
    ustMenuGoster: true,
    menuEtiket: "Kurumsal",
    menuKonum: "END",
  });
  assert.equal(published.aboutNavAktif, false);
  assert.equal(preview.aboutNavAktif, true);
  assert.equal(preview.aboutNavEtiket, "Kurumsal");
  assert.equal(preview.aboutNavKonum, "END");
});
