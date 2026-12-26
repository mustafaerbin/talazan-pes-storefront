import manifestImport from './theme-component-presets.v2.generated.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const manifest = manifestImport as any;

export const THEME_PRESET_VERSION = manifest.presetVersion as number;

const THEME_CODES = [
    'minimal',
    'modern',
    'fashion',
    'electronics',
    'cosmetics',
    'mega-market',
    'studio',
    'sidebar',
    'tech-hub',
    'boutique'
] as const;

export type ThemePresetCode = (typeof THEME_CODES)[number];
export type MediaSource = 'theme' | 'merchant' | 'none' | 'legacy';

export interface ApplyThemePresetOptions {
    explicitLayout?: string;
    empty?: boolean;
    /** Tam bölüm sıfırlama — merchant içeriğinin üzerine yazılabilir. */
    fullSectionReset?: boolean;
}

function normalizeTheme(themeCode?: string): ThemePresetCode {
    const t = (themeCode ?? 'modern').trim().toLowerCase();
    return (THEME_CODES.includes(t as ThemePresetCode) ? t : 'modern') as ThemePresetCode;
}

function deepClone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value ?? {})) as T;
}

function hasText(value: unknown): boolean {
    return typeof value === 'string' && value.trim().length > 0;
}

/** Tek bir görsel yuvasının sahipliğini çözümler (mediaId merchant önceliği). */
export function resolveSlotMediaSource(
    holder: Record<string, unknown>,
    urlKey: string,
    sourceKey: string,
    mediaIdKey: string
): MediaSource {
    const mediaId = holder[mediaIdKey];
    if (mediaId != null && mediaId !== '') return 'merchant';

    const explicit = holder[sourceKey];
    if (explicit === 'none') return 'none';
    if (explicit === 'merchant' || explicit === 'legacy') return explicit;

    const url = holder[urlKey];
    if (!hasText(url)) return 'none';

    if (explicit === 'theme') return 'theme';
    if (typeof url === 'string' && !url.includes('/vitrin-demo/')) return 'legacy';
    if (holder['themeAssetKey']) return 'theme';
    if (typeof url === 'string' && url.includes('/vitrin-demo/')) return 'theme';
    return 'legacy';
}

function isPlaceholderProcessStep(step: Record<string, unknown>): boolean {
    return !hasText(step['baslik']) && !hasText(step['aciklama']) && !hasText(step['altBaslik']);
}

function isPlaceholderFaqItem(item: Record<string, unknown>): boolean {
    return !hasText(item['soru']) && !hasText(item['cevap']);
}

function isPlaceholderSlide(slide: Record<string, unknown>): boolean {
    return (
        !hasText(slide['baslik']) &&
        !hasText(slide['altBaslik']) &&
        !hasText(slide['resimUrl']) &&
        !hasText(slide['ctaUrl'])
    );
}

function isPlaceholderPromo(promo: Record<string, unknown>): boolean {
    return !hasText(promo['baslik']) && !hasText(promo['resimUrl']) && !hasText(promo['url']);
}

function isPlaceholderGalleryItem(item: Record<string, unknown>): boolean {
    return !hasText(item['resimUrl']) && !hasText(item['alt']);
}

function isPlaceholderTrust(item: Record<string, unknown>): boolean {
    return !hasText(item['baslik']) && !hasText(item['aciklama']);
}

function isPlaceholderButton(btn: Record<string, unknown>): boolean {
    return !hasText(btn['label']) && !hasText(btn['url']);
}

export function isStructuralPlaceholderArray(key: string, value: unknown): boolean {
    if (!Array.isArray(value) || value.length === 0) return true;
    const rows = value as Array<Record<string, unknown>>;
    switch (key) {
        case 'processSteps':
            return rows.every(isPlaceholderProcessStep);
        case 'faqItems':
            return rows.every(isPlaceholderFaqItem);
        case 'slides':
            return rows.every(isPlaceholderSlide);
        case 'promotions':
            return rows.every(isPlaceholderPromo);
        case 'gallery':
            return rows.every(isPlaceholderGalleryItem);
        case 'items':
            return rows.every(isPlaceholderTrust);
        case 'buttons':
            return rows.every(isPlaceholderButton);
        default:
            return false;
    }
}

function shouldReplaceArray(key: string, prior: unknown, fullReset: boolean): boolean {
    if (fullReset) return true;
    return isStructuralPlaceholderArray(key, prior);
}

function fillMediaSlotFromPreset(
    target: Record<string, unknown>,
    preset: Record<string, unknown>,
    urlKey: string,
    sourceKey: string,
    mediaIdKey: string
): void {
    const src = resolveSlotMediaSource(target, urlKey, sourceKey, mediaIdKey);
    if (src === 'merchant' || src === 'legacy' || src === 'none') return;
    if (!isMissing(target[urlKey]) && src === 'theme') return;
    if (src === 'theme' || isMissing(target[urlKey])) {
        if (!hasText(preset[urlKey])) return;
        target[urlKey] = preset[urlKey];
        target[sourceKey] = 'theme';
        if (preset['themeAssetKey'] != null) target['themeAssetKey'] = preset['themeAssetKey'];
        target[mediaIdKey] = undefined;
    }
}

function isThemeRefreshable(source: MediaSource): boolean {
    return source === 'theme';
}

function applyThemeImageFields(
    target: Record<string, unknown>,
    fresh: Record<string, unknown>,
    urlKey: string,
    sourceKey: string,
    mediaIdKey: string,
    themeAssetKey = 'themeAssetKey'
): void {
    const source = resolveSlotMediaSource(target, urlKey, sourceKey, mediaIdKey);
    if (!isThemeRefreshable(source)) return;
    if (fresh[urlKey] != null && hasText(fresh[urlKey])) {
        target[urlKey] = fresh[urlKey];
        target[sourceKey] = 'theme';
        if (fresh[themeAssetKey] != null) target[themeAssetKey] = fresh[themeAssetKey];
        target[mediaIdKey] = undefined;
    }
}

function refreshSlideThemeMedia(slide: Record<string, unknown>, freshSlide: Record<string, unknown>): void {
    applyThemeImageFields(slide, freshSlide, 'resimUrl', 'mediaSource', 'websiteMediaId');
    applyThemeImageFields(slide, freshSlide, 'mobileResimUrl', 'mobileMediaSource', 'mobileWebsiteMediaId');
}

function refreshPromoThemeMedia(promo: Record<string, unknown>, freshPromo: Record<string, unknown>): void {
    applyThemeImageFields(promo, freshPromo, 'resimUrl', 'mediaSource', 'websiteMediaId');
    applyThemeImageFields(promo, freshPromo, 'mobileResimUrl', 'mobileMediaSource', 'mobileWebsiteMediaId');
}

function refreshGalleryItemThemeMedia(item: Record<string, unknown>, freshItem: Record<string, unknown>): void {
    applyThemeImageFields(item, freshItem, 'resimUrl', 'mediaSource', 'websiteMediaId');
}

export function faqIllustrationForTheme(themeCode?: string): string {
    const theme = normalizeTheme(themeCode);
    const def = manifest.themes[theme]?.components?.sss?.defaults as { resimUrl?: string } | undefined;
    return def?.resimUrl ?? manifest.themes.modern?.components?.sss?.defaults?.resimUrl ?? '';
}

export function themeRecommendedLayout(merchantComponentId: string, themeCode?: string): string | undefined {
    const theme = normalizeTheme(themeCode);
    const comp = manifest.themes[theme]?.components?.[merchantComponentId] as
        | { recommendedLayout?: string; defaults?: { layout?: string } }
        | undefined;
    return comp?.recommendedLayout ?? comp?.defaults?.layout;
}

function mergeSliderSlides(
    existingSlides: Array<Record<string, unknown>> | undefined,
    defaultSlides: Array<Record<string, unknown>>,
    fullReset: boolean
): Array<Record<string, unknown>> {
    if (fullReset || !existingSlides?.length) {
        return deepClone(defaultSlides);
    }
    return existingSlides.map((slide, i) => {
        const def = defaultSlides[i] ?? defaultSlides[0];
        if (!def) return deepClone(slide);
        const out = deepClone(slide);
        const src = resolveSlotMediaSource(out, 'resimUrl', 'mediaSource', 'websiteMediaId');
        if (isThemeRefreshable(src) || (!hasText(out['resimUrl']) && src !== 'merchant' && src !== 'legacy')) {
            out['resimUrl'] = def['resimUrl'];
            out['themeAssetKey'] = def['themeAssetKey'];
            out['mediaSource'] = 'theme';
            out['websiteMediaId'] = undefined;
        }
        return out;
    });
}

export function applyThemeComponentPreset(
    merchantComponentId: string,
    themeCode: string | undefined,
    base: Record<string, unknown>,
    options?: ApplyThemePresetOptions
): Record<string, unknown> {
    if (options?.empty) return deepClone(base);

    const theme = normalizeTheme(themeCode);
    const fullReset = options?.fullSectionReset === true;
    const prior = deepClone(base) as Record<string, unknown>;
    const themeBlock = manifest.themes[theme]?.components?.[merchantComponentId] as
        | { recommendedLayout?: string; defaults?: Record<string, unknown> }
        | undefined;

    if (!themeBlock?.defaults) return prior;

    const defaults = deepClone(themeBlock.defaults) as Record<string, unknown>;
    const explicitLayout = options?.explicitLayout?.trim();
    const priorLayout = typeof prior.layout === 'string' ? prior.layout : undefined;
    const themeRecLayout = themeBlock.recommendedLayout ?? (defaults.layout as string | undefined);

    const priorFaqImg = prior.resimUrl;
    const priorFaqSource = prior.mediaSource;
    const priorFaqKey = prior.themeAssetKey;
    const priorFaqMediaId = prior.websiteMediaId;

    const next = deepClone(prior) as Record<string, unknown>;

    const scalarKeys = Object.keys(defaults).filter(
        (k) => !['slides', 'promotions', 'gallery', 'faqItems', 'items', 'processSteps', 'buttons'].includes(k)
    );
    for (const key of scalarKeys) {
        if (fullReset || next[key] == null || next[key] === '') {
            next[key] = defaults[key];
        }
    }

    if (defaults.slides) {
        next.slides = mergeSliderSlides(
            prior.slides as Array<Record<string, unknown>> | undefined,
            defaults.slides as Array<Record<string, unknown>>,
            shouldReplaceArray('slides', prior.slides, fullReset)
        );
    }
    if (defaults.promotions && shouldReplaceArray('promotions', prior.promotions, fullReset)) {
        next.promotions = deepClone(defaults.promotions);
    }
    if (defaults.gallery && shouldReplaceArray('gallery', prior.gallery, fullReset)) {
        next.gallery = deepClone(defaults.gallery);
    }
    if (defaults.faqItems && shouldReplaceArray('faqItems', prior.faqItems, fullReset)) {
        next.faqItems = deepClone(defaults.faqItems);
    }
    if (defaults.items && shouldReplaceArray('items', prior.items, fullReset)) {
        next.items = deepClone(defaults.items);
    }
    if (defaults.processSteps && shouldReplaceArray('processSteps', prior.processSteps, fullReset)) {
        next.processSteps = deepClone(defaults.processSteps);
    }
    if (defaults.buttons && shouldReplaceArray('buttons', prior.buttons, fullReset)) {
        next.buttons = deepClone(defaults.buttons);
    }

    next.presetVersion = THEME_PRESET_VERSION;
    next._ornekIcerik = true;

    if (explicitLayout) {
        next.layout = explicitLayout;
    } else if (priorLayout && !fullReset) {
        next.layout = priorLayout;
    } else if (themeRecLayout) {
        next.layout = themeRecLayout;
    }

    if (merchantComponentId === 'sss') {
        const layout = next.layout as string;
        if (layout === 'full') {
            next.resimUrl = priorFaqImg ?? '';
            next.mediaSource = priorFaqSource ?? (hasText(priorFaqImg) ? 'legacy' : 'none');
            next.themeAssetKey = priorFaqKey;
            next.websiteMediaId = priorFaqMediaId;
        } else if (!fullReset && (priorFaqSource === 'merchant' || priorFaqSource === 'legacy')) {
            next.resimUrl = priorFaqImg;
            next.mediaSource = priorFaqSource;
            next.themeAssetKey = priorFaqKey;
            next.websiteMediaId = priorFaqMediaId;
        } else if (!fullReset && priorFaqSource === 'none') {
            next.resimUrl = '';
            next.mediaSource = 'none';
        }
    }

    return next;
}

/** Yalnızca tema sahipli görselleri günceller; metin ve merchant alanlarına dokunmaz. */
export function refreshThemeOwnedMediaOnly(
    merchantComponentId: string,
    themeCode: string | undefined,
    current: Record<string, unknown>
): Record<string, unknown> {
    const theme = normalizeTheme(themeCode);
    const next = deepClone(current);
    const fresh = applyThemeComponentPreset(merchantComponentId, theme, {}, { fullSectionReset: true });

    if (merchantComponentId === 'slider' && Array.isArray(next.slides) && Array.isArray(fresh.slides)) {
        const freshSlides = fresh.slides as Array<Record<string, unknown>>;
        next.slides = (next.slides as Array<Record<string, unknown>>).map((slide, i) => {
            const out = deepClone(slide);
            refreshSlideThemeMedia(out, freshSlides[i] ?? freshSlides[0] ?? {});
            return out;
        });
        return next;
    }

    if (merchantComponentId === 'kampanyalar' && Array.isArray(next.promotions) && Array.isArray(fresh.promotions)) {
        const freshPromos = fresh.promotions as Array<Record<string, unknown>>;
        next.promotions = (next.promotions as Array<Record<string, unknown>>).map((promo, i) => {
            const out = deepClone(promo);
            refreshPromoThemeMedia(out, freshPromos[i] ?? {});
            return out;
        });
        return next;
    }

    if (merchantComponentId === 'fotograf-galerisi' && Array.isArray(next.gallery) && Array.isArray(fresh.gallery)) {
        const freshGal = fresh.gallery as Array<Record<string, unknown>>;
        next.gallery = (next.gallery as Array<Record<string, unknown>>).map((item, i) => {
            const out = deepClone(item);
            refreshGalleryItemThemeMedia(out, freshGal[i] ?? {});
            return out;
        });
        return next;
    }

    if (merchantComponentId === 'sss') {
        const src = resolveSlotMediaSource(next, 'resimUrl', 'mediaSource', 'websiteMediaId');
        if (isThemeRefreshable(src)) {
            next.resimUrl = fresh.resimUrl;
            next.themeAssetKey = fresh.themeAssetKey;
            next.mediaSource = 'theme';
            next.websiteMediaId = undefined;
        }
        return next;
    }

    applyThemeImageFields(next, fresh, 'resimUrl', 'mediaSource', 'websiteMediaId');
    applyThemeImageFields(next, fresh, 'posterResimUrl', 'posterMediaSource', 'posterWebsiteMediaId');
    return next;
}

function isMissing(value: unknown): boolean {
    if (value == null) return true;
    if (typeof value === 'string' && value.trim() === '') return true;
    if (Array.isArray(value) && value.length === 0) return true;
    return false;
}

const MEDIA_SLOT_KEYS = new Set([
    'resimUrl',
    'mediaSource',
    'websiteMediaId',
    'themeAssetKey',
    'posterResimUrl',
    'posterMediaSource',
    'posterWebsiteMediaId',
    'mobileResimUrl',
    'mobileMediaSource',
    'mobileWebsiteMediaId'
]);

/** Eksik alanları doldurur; merchant/legacy/none medya yuvalarına dokunmaz. */
export function fillMissingPresetFields(
    merchantComponentId: string,
    themeCode: string | undefined,
    current: Record<string, unknown>
): Record<string, unknown> {
    const preset = applyThemeComponentPreset(merchantComponentId, themeCode, {}, { fullSectionReset: true });
    const next = deepClone(current);

    for (const [key, val] of Object.entries(preset)) {
        if (key.startsWith('_') || MEDIA_SLOT_KEYS.has(key)) continue;
        if (
            ['slides', 'promotions', 'gallery', 'faqItems', 'items', 'processSteps', 'buttons'].includes(key)
        ) {
            if (shouldReplaceArray(key, next[key], false)) {
                next[key] = deepClone(val);
            }
            continue;
        }
        if (isMissing(next[key])) next[key] = deepClone(val);
    }

    fillMediaSlotFromPreset(next, preset, 'resimUrl', 'mediaSource', 'websiteMediaId');
    fillMediaSlotFromPreset(next, preset, 'posterResimUrl', 'posterMediaSource', 'posterWebsiteMediaId');

    if (merchantComponentId === 'slider' && Array.isArray(next.slides) && Array.isArray(preset.slides)) {
        const pSlides = preset.slides as Array<Record<string, unknown>>;
        next.slides = (next.slides as Array<Record<string, unknown>>).map((slide, i) => {
            const out = deepClone(slide);
            const ps = pSlides[i] ?? pSlides[0] ?? {};
            if (isPlaceholderSlide(out)) {
                return deepClone(ps);
            }
            fillMediaSlotFromPreset(out, ps, 'resimUrl', 'mediaSource', 'websiteMediaId');
            fillMediaSlotFromPreset(out, ps, 'mobileResimUrl', 'mobileMediaSource', 'mobileWebsiteMediaId');
            return out;
        });
    }

    return next;
}

/** Tema değişiminde yalnızca uygun tema görsellerini günceller. */
export function adaptAyarlarForThemeSwitch(
    merchantComponentId: string,
    fromTheme: string | undefined,
    toTheme: string | undefined,
    current: Record<string, unknown>
): Record<string, unknown> {
    const from = normalizeTheme(fromTheme);
    const to = normalizeTheme(toTheme);
    if (from === to) return deepClone(current);

    const next = deepClone(current);
    const fresh = applyThemeComponentPreset(merchantComponentId, to, {}, { fullSectionReset: true });
    const oldRec = themeRecommendedLayout(merchantComponentId, from);
    const newRec = themeRecommendedLayout(merchantComponentId, to);

    if (merchantComponentId === 'sss') {
        const layout = next.layout as string | undefined;
        const src = resolveSlotMediaSource(next, 'resimUrl', 'mediaSource', 'websiteMediaId');
        if (layout !== 'full' && isThemeRefreshable(src)) {
            next.resimUrl = fresh.resimUrl;
            next.themeAssetKey = fresh.themeAssetKey;
            next.mediaSource = 'theme';
            next.websiteMediaId = undefined;
        }
        if (layout && layout !== oldRec) {
            // merchant layout
        } else if (newRec && layout !== 'full') {
            next.layout = newRec;
        }
        next.presetVersion = THEME_PRESET_VERSION;
        return next;
    }

    if (merchantComponentId === 'slider' && Array.isArray(next.slides) && Array.isArray(fresh.slides)) {
        const freshSlides = fresh.slides as Array<Record<string, unknown>>;
        next.slides = (next.slides as Array<Record<string, unknown>>).map((slide, i) => {
            const out = deepClone(slide);
            refreshSlideThemeMedia(out, freshSlides[i] ?? freshSlides[0] ?? {});
            return out;
        });
        const layout = next.layout as string | undefined;
        if (!layout || layout === oldRec) {
            next.layout = fresh.layout;
        }
        next.presetVersion = THEME_PRESET_VERSION;
        return next;
    }

    if (merchantComponentId === 'kampanyalar' && Array.isArray(next.promotions) && Array.isArray(fresh.promotions)) {
        const freshPromos = fresh.promotions as Array<Record<string, unknown>>;
        next.promotions = (next.promotions as Array<Record<string, unknown>>).map((promo, i) => {
            const out = deepClone(promo);
            refreshPromoThemeMedia(out, freshPromos[i] ?? {});
            return out;
        });
        return next;
    }

    if (merchantComponentId === 'fotograf-galerisi' && Array.isArray(next.gallery) && Array.isArray(fresh.gallery)) {
        const freshGal = fresh.gallery as Array<Record<string, unknown>>;
        next.gallery = (next.gallery as Array<Record<string, unknown>>).map((item, i) => {
            const out = deepClone(item);
            refreshGalleryItemThemeMedia(out, freshGal[i] ?? {});
            return out;
        });
        return next;
    }

    applyThemeImageFields(next, fresh, 'resimUrl', 'mediaSource', 'websiteMediaId');
    applyThemeImageFields(next, fresh, 'posterResimUrl', 'posterMediaSource', 'posterWebsiteMediaId');

    if (newRec && (!next.layout || next.layout === oldRec)) {
        next.layout = newRec;
    }
    next.presetVersion = THEME_PRESET_VERSION;
    return next;
}

export function getManifestForTests(): typeof manifest {
    return manifest;
}

/** Testler için deterministik JSON. */
export function normalizePresetSnapshot(value: unknown): string {
    return JSON.stringify(value, (_k, v) => (v === undefined ? null : v));
}