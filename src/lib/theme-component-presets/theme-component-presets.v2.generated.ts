/** Generated — do not edit. Run build-theme-component-presets-v2.mjs */
export default {
  "presetVersion": 2,
  "mediaBase": "/vitrin-demo/media",
  "themes": {
    "minimal": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-minimal.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "single",
          "defaults": {
            "layout": "single",
            "slides": [
              {
                "baslik": "Sade koleksiyon",
                "altBaslik": "Temiz vitrin düzeni",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Temiz vitrin düzeni",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "modern": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-modern.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "slider",
          "defaults": {
            "layout": "slider",
            "slides": [
              {
                "baslik": "Yeni sezona hazır",
                "altBaslik": "Çağdaş mağaza sunumu",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Çağdaş mağaza sunumu",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              },
              {
                "baslik": "Kategoriler",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/category-terlik.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.2"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "fashion": {
      "components": {
        "sss": {
          "recommendedLayout": "image_right",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-fashion.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "overlay",
          "defaults": {
            "layout": "overlay",
            "slides": [
              {
                "baslik": "Sezon editoryali",
                "altBaslik": "Koleksiyonu keşfedin",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Koleksiyonu keşfedin",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "electronics": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-electronics.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "slider",
          "defaults": {
            "layout": "slider",
            "slides": [
              {
                "baslik": "Teknoloji vitrini",
                "altBaslik": "Ürün detayları ön planda",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Ürün detayları ön planda",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "cosmetics": {
      "components": {
        "sss": {
          "recommendedLayout": "image_right",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-cosmetics.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "overlay",
          "defaults": {
            "layout": "overlay",
            "slides": [
              {
                "baslik": "Bakım rutininiz",
                "altBaslik": "Yumuşak ürün sunumu",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Yumuşak ürün sunumu",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "mega-market": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-mega-market.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "slider",
          "defaults": {
            "layout": "slider",
            "slides": [
              {
                "baslik": "Haftanın fırsatları",
                "altBaslik": "Geniş ürün seçkisi",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Geniş ürün seçkisi",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              },
              {
                "baslik": "Kategoriler",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/category-terlik.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.2"
              },
              {
                "baslik": "Yeni gelenler",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.3"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-ayakkabi-kampanya.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "studio": {
      "components": {
        "sss": {
          "recommendedLayout": "image_right",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-studio.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "overlay",
          "defaults": {
            "layout": "overlay",
            "slides": [
              {
                "baslik": "Kampanya hikayesi",
                "altBaslik": "Editoryal vitrin",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Editoryal vitrin",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "sidebar": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-sidebar.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "single",
          "defaults": {
            "layout": "single",
            "slides": [
              {
                "baslik": "Aracına iyi bak",
                "altBaslik": "Oto bakım rehberi",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Oto bakım rehberi",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "tech-hub": {
      "components": {
        "sss": {
          "recommendedLayout": "image_left",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-tech-hub.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "slider",
          "defaults": {
            "layout": "slider",
            "slides": [
              {
                "baslik": "Akıllı alışveriş",
                "altBaslik": "Net ürün katalogu",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Net ürün katalogu",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-oto-bakim.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/product-oto-bakim-seti.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    },
    "boutique": {
      "components": {
        "sss": {
          "recommendedLayout": "image_right",
          "defaults": {
            "firstOpen": true,
            "intro": "Sık sorulan konulara kısa yanıtlar.",
            "faqItems": [
              {
                "id": "f1",
                "soru": "Sipariş durumumu nasıl takip ederim?",
                "cevap": "Hesabınızdan veya size iletilen bilgiler üzerinden takip edebilirsiniz.",
                "icon": "package"
              },
              {
                "id": "f2",
                "soru": "İade süreci nasıl işler?",
                "cevap": "İade koşullarını mağaza politikalarınıza göre düzenleyip müşterilerinize açıklayın.",
                "icon": "refresh"
              },
              {
                "id": "f3",
                "soru": "Ödeme seçenekleri nelerdir?",
                "cevap": "Aktif ödeme yöntemleriniz ödeme adımında listelenir.",
                "icon": "card"
              }
            ],
            "resimUrl": "/vitrin-demo/illustrations/faq-boutique.svg",
            "mediaSource": "theme",
            "themeAssetKey": "faq"
          }
        },
        "slider": {
          "recommendedLayout": "overlay",
          "defaults": {
            "layout": "overlay",
            "slides": [
              {
                "baslik": "Seçkin parçalar",
                "altBaslik": "Butik koleksiyon",
                "ctaMetin": "Keşfet",
                "ctaUrl": "/ara",
                "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
                "mediaSource": "theme",
                "themeAssetKey": "hero.primary"
              }
            ]
          }
        },
        "baslik": {
          "defaults": {
            "headingText": "Mağazanıza hoş geldiniz",
            "headingLevel": 2,
            "textAlign": "left"
          }
        },
        "zengin-metin": {
          "defaults": {
            "html": "<p><strong>Mağazanızı tanıtan kısa bir metin.</strong></p><p>Bu alanı kampanya ve bilgilendirme için düzenleyin.</p>"
          }
        },
        "gorsel": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "altText": "Tema tanıtım görseli",
            "mediaSource": "theme",
            "themeAssetKey": "banner.primary",
            "aspectRatio": "landscape"
          }
        },
        "butonlar": {
          "defaults": {
            "buttonMode": "group",
            "buttons": [
              {
                "label": "Koleksiyonu keşfet",
                "url": "/ara",
                "style": "primary"
              },
              {
                "label": "İletişim",
                "url": "/iletisim",
                "style": "outline"
              }
            ]
          }
        },
        "bilgilendirme-kutusu": {
          "defaults": {
            "description": "Bilgi metninizi buraya yazın.",
            "infoVariant": "info"
          }
        },
        "kampanyalar": {
          "defaults": {
            "promotions": [
              {
                "baslik": "Öne çıkanlar",
                "altBaslik": "Butik koleksiyon",
                "ctaMetin": "İncele",
                "url": "/ara",
                "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
                "mediaSource": "theme",
                "themeAssetKey": "promo.1"
              }
            ]
          }
        },
        "gorsel-ve-metin": {
          "defaults": {
            "resimUrl": "/vitrin-demo/media/banner-konfor-her-yerde.webp",
            "ctaMetin": "Daha fazla bilgi",
            "ctaUrl": "/hakkimizda",
            "mediaSource": "theme",
            "themeAssetKey": "image_text.primary"
          }
        },
        "fotograf-galerisi": {
          "defaults": {
            "layout": "three",
            "gallery": [
              {
                "resimUrl": "/vitrin-demo/media/product-spor-ayakkabi.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.1"
              },
              {
                "resimUrl": "/vitrin-demo/media/product-konfor-terlik.webp",
                "alt": "Ürün",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.2"
              },
              {
                "resimUrl": "/vitrin-demo/media/category-ayakkabi.webp",
                "alt": "Kategori",
                "mediaSource": "theme",
                "themeAssetKey": "gallery.3"
              }
            ]
          }
        },
        "video": {
          "defaults": {
            "videoUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
            "posterResimUrl": "/vitrin-demo/media/hero-kamp-koleksiyon.webp",
            "mediaSource": "theme",
            "themeAssetKey": "video.poster"
          }
        },
        "surec-adimlari": {
          "defaults": {
            "showNumbers": true,
            "processSteps": [
              {
                "id": "s1",
                "baslik": "Keşfet",
                "aciklama": "Kataloğunuzu inceleyin.",
                "icon": "search"
              },
              {
                "id": "s2",
                "baslik": "Seçin",
                "aciklama": "Ürünleri sepete ekleyin.",
                "icon": "package"
              },
              {
                "id": "s3",
                "baslik": "Ödeme",
                "aciklama": "Güvenli ödeme adımını tamamlayın.",
                "icon": "card"
              },
              {
                "id": "s4",
                "baslik": "Teslimat",
                "aciklama": "Kargo bilgisi sipariş özetinde yer alır.",
                "icon": "truck"
              }
            ]
          }
        },
        "duyuru": {
          "defaults": {
            "announcementText": "Duyuru ve kampanya metninizi buraya yazın.",
            "showCountdown": false
          }
        },
        "magaza-avantajlari": {
          "defaults": {
            "items": [
              {
                "baslik": "Sipariş takibi",
                "aciklama": "Müşteriler sipariş durumunu hesaplarından izleyebilir.",
                "icon": "package"
              },
              {
                "baslik": "Güvenli ödeme",
                "aciklama": "Ödeme işlemleri mağaza altyapınız üzerinden yapılır.",
                "icon": "shield"
              },
              {
                "baslik": "Destek",
                "aciklama": "İletişim bilgilerinizi güncel tutun.",
                "icon": "headset"
              }
            ]
          }
        }
      }
    }
  }
} as const;
