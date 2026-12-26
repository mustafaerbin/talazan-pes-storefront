"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LABELS, ROUTES } from "@/config/constants";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useCommerceCart } from "@/hooks/use-commerce-cart";
import { usePreviewFixture } from "@/lib/preview-fixture/preview-fixture-context";
import {
  previewSessionGet,
  previewSessionSet,
  CHECKOUT_RESULT_KEY,
} from "@/lib/preview-fixture/checkout-session";
import { classifyOrderPayment, confirmationCartDecision, isTerminalPaytrStatus, shouldPollPaytrStatus } from "@/components/commerce/order-payment-status";
import { applyConfirmationCartDecision } from "@/modules/checkout/checkout-cart-lifecycle";
import { startPaytrStatusPoll } from "@/modules/checkout/paytr-status-poll";
import { useFirmaId } from "@/hooks/use-firma-id";
import { getApiErrorMessage } from "@/api/client";
import { storeService } from "@/services/store.service";
import { formatPrice } from "@/lib/utils";
import type { StoreSiparisSonucDto } from "@/types/api";
import { toast } from "sonner";
import { OrderStatusBanner } from "@/components/commerce/order-status-banner";

function readStoredOrder(preview: ReturnType<typeof usePreviewFixture>): StoreSiparisSonucDto | null {
  const raw = previewSessionGet(preview, CHECKOUT_RESULT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoreSiparisSonucDto;
  } catch {
    return null;
  }
}

const PAYMENT_LABEL: Record<ReturnType<typeof classifyOrderPayment>, string> = {
  received: "Ödeme bekleniyor",
  "payment-pending": "Kart ödemesi bekleniyor",
  "bank-pending": "Havale bekleniyor — sipariş ödenmiş değil",
  cod: "Kapıda ödeme — henüz tahsil edilmedi",
  paid: "Ödendi",
  "payment-failed": "Ödeme tamamlanamadı",
  "payment-expired": "Ödeme süresi doldu",
  "payment-review": "Ödeme sonucu inceleniyor",
  unknown: "Ödeme durumu doğrulanıyor",
};

function paymentLabel(order: StoreSiparisSonucDto, paytrFail: boolean) {
  return PAYMENT_LABEL[classifyOrderPayment(order, paytrFail)];
}

function heading(order: StoreSiparisSonucDto) {
  const kind = classifyOrderPayment(order, false);
  if (kind === "paid") return "Ödemeniz alındı";
  if (kind === "payment-failed") return "Ödeme alınamadı";
  if (kind === "payment-expired") return "Ödeme süresi doldu";
  if (kind === "payment-review") return "Ödeme sonucu inceleniyor";
  if (kind === "payment-pending" || kind === "unknown") return "Siparişiniz oluşturuldu";
  return "Siparişiniz oluşturuldu";
}

export function OrderConfirmation() {
  const previewFixture = usePreviewFixture();
  const firmaId = useFirmaId();
  const user = useAuthStore((s) => s.user);
  const registerUser = useAuthStore((s) => s.register);
  const cart = useCommerceCart();
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const [paytrFail, setPaytrFail] = useState(false);
  const [order, setOrder] = useState<StoreSiparisSonucDto | null>(null);
  const [ready, setReady] = useState(false);
  const [backendReachable, setBackendReachable] = useState(false);
  const [pollUncertain, setPollUncertain] = useState(false);
  const [siparisNo, setSiparisNo] = useState("");
  const [takipToken, setTakipToken] = useState("");
  const [parola, setParola] = useState("");
  const [busy, setBusy] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const applyCartDecision = (next: StoreSiparisSonucDto | null, reachable: boolean) => {
    applyConfirmationCartDecision({
      preview: previewFixture,
      decision: confirmationCartDecision(next, reachable),
      siparisNo: next?.siparisNo,
      currentItems: cartRef.current.items,
      replaceCart: (remaining) => {
        const live = cartRef.current;
        const keep = new Map(remaining.map((item) => [item.urunId, item.adet]));
        for (const item of live.items) {
          const left = keep.get(item.urunId);
          if (left == null) live.removeItem(item.urunId);
          else if (left !== item.adet) live.updateQuantity(item.urunId, left);
        }
      },
    });
  };

  useEffect(() => {
    const stored = readStoredOrder(previewFixture);
    const failed = new URLSearchParams(window.location.search).get("paytr") === "fail";
    setOrder(stored);
    setPaytrFail(failed);
    setReady(true);
    if (!previewFixture && stored?.siparisNo && stored.takipToken) {
      storeService
        .trackOrder({ firmaId, siparisNo: stored.siparisNo, takipToken: stored.takipToken })
        .then((result) => {
          setOrder((prev) => {
            const base = prev ?? stored;
            if (base && isTerminalPaytrStatus(base) && !isTerminalPaytrStatus({ ...base, ...result })) {
              return base;
            }
            const next = { ...base, ...result, takipToken: stored.takipToken };
            previewSessionSet(previewFixture, CHECKOUT_RESULT_KEY, JSON.stringify(next));
            applyCartDecision(next, true);
            return next;
          });
          setBackendReachable(true);
        })
        .catch(() => {
          setBackendReachable(false);
        });
    } else if (stored && (stored.odemeYontemi === "HAVALE_EFT" || stored.odemeYontemi === "KAPIDA_ODEME")) {
      setBackendReachable(true);
      applyCartDecision(stored, true);
    }
  }, [firmaId, previewFixture]);

  useEffect(() => {
    if (previewFixture) return;
    if (!order?.siparisNo || !shouldPollPaytrStatus(order)) {
      return;
    }
    const siparisNo = order.siparisNo;
    const takipToken = order.takipToken;
    const poll = startPaytrStatusPoll({
      siparisNo,
      takipToken,
      firmaId,
      initial: order,
      track: (payload) => storeService.trackOrder(payload),
      onUpdate: (next) => {
        setOrder((prev) => {
          if (prev?.siparisNo && prev.siparisNo !== siparisNo) return prev;
          if (prev && isTerminalPaytrStatus(prev) && !isTerminalPaytrStatus(next)) {
            return prev;
          }
          previewSessionSet(previewFixture, CHECKOUT_RESULT_KEY, JSON.stringify(next));
          return next;
        });
        setBackendReachable(true);
        applyCartDecision(next, true);
      },
      onUncertain: () => setPollUncertain(true),
    });
    return () => poll.stop();
  }, [firmaId, order?.siparisNo, previewFixture]);

  const lookup = async (payload: { siparisNo: string; takipToken?: string }) => {
    if (previewFixture) {
      toast.error("Önizleme modunda sipariş sorgulanamaz.");
      return;
    }
    setBusy(true);
    try {
      const result = await storeService.trackOrder({ firmaId, ...payload });
      const stored = readStoredOrder(previewFixture);
      const next = { ...result, takipToken: payload.takipToken || stored?.takipToken };
      setOrder(next);
      setBackendReachable(true);
      if (next.takipToken) previewSessionSet(previewFixture, CHECKOUT_RESULT_KEY, JSON.stringify(next));
      applyCartDecision(next, true);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const createAccount = async () => {
    if (previewFixture) {
      toast.error("Önizleme modunda hesap oluşturulamaz.");
      return;
    }
    if (!order?.email || !order.siparisNo || !order.takipToken) return;
    setBusy(true);
    try {
      await registerUser({
        firmaId,
        email: order.email,
        ad: order.musteriAdi ?? "",
        soyad: order.musteriSoyadi ?? "",
        telefon: order.telefon,
        parola,
      });
      await storeService.claimOrder({ firmaId, siparisNo: order.siparisNo, takipToken: order.takipToken });
      setClaimed(true);
      toast.success("Hesabınız oluşturuldu ve sipariş bağlandı");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const claimExisting = async () => {
    if (!order?.siparisNo || !order.takipToken) return;
    setBusy(true);
    try {
      await storeService.claimOrder({ firmaId, siparisNo: order.siparisNo, takipToken: order.takipToken });
      setClaimed(true);
      toast.success("Sipariş hesabınıza bağlandı");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return null;

  if (!order) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>Sipariş takibi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Sipariş numarası tek başına yetmez. Onay ekranındaki takip anahtarını da girin.
          </p>
          <div className="space-y-2">
            <Label htmlFor="siparisNo">Sipariş numarası</Label>
            <Input id="siparisNo" value={siparisNo} onChange={(event) => setSiparisNo(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="takipToken">Takip anahtarı</Label>
            <Input id="takipToken" value={takipToken} onChange={(event) => setTakipToken(event.target.value)} />
          </div>
          <Button
            className="w-full"
            disabled={busy || !siparisNo || !takipToken}
            onClick={() => lookup({ siparisNo, takipToken })}
          >
            Siparişi göster
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{heading(order)}</h1>
        <p className="mt-2 text-muted-foreground">
          Sipariş no: <span className="font-semibold text-foreground">{order.siparisNo}</span>
        </p>
        {classifyOrderPayment(order, paytrFail) === "payment-failed" && (
          <p className="mt-2 text-sm text-destructive">
            Kart ödemesi tamamlanmadı. Sipariş ödenmiş değil.
          </p>
        )}
        {(classifyOrderPayment(order, paytrFail) === "unknown" || pollUncertain || (!backendReachable && order.odemeYontemi === "PAYTR")) && (
          <p className="mt-2 text-sm text-muted-foreground">
            Ödeme sonucu henüz doğrulanmadı. Backend sonucu bekleniyor.
          </p>
        )}
      </div>

      <OrderStatusBanner order={order} paytrFail={paytrFail} />

      <Card>
        <CardContent className="space-y-4 p-6">
          <p className="text-sm font-medium text-muted-foreground">{paymentLabel(order, paytrFail)}</p>
          {order.kalemler?.map((item) => (
            <div key={`${item.firmaUrunId}-${item.urunIsim}`} className="flex justify-between gap-3 text-sm">
              <span>
                {item.urunIsim}
                {item.varyantBilgisi ? ` · ${item.varyantBilgisi}` : ""} × {item.adet}
              </span>
              <span>{formatPrice(item.tutar ?? 0)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-border pt-3 font-semibold">
            <span>{LABELS.total}</span>
            <span>{formatPrice(order.toplam ?? 0)}</span>
          </div>
          {order.teslimatAdres && (
            <p className="text-sm text-muted-foreground">
              Teslimat: {order.teslimatAdres}
            </p>
          )}
          {order.faturaAdres && order.faturaAdres !== order.teslimatAdres && (
            <p className="text-sm text-muted-foreground">Fatura: {order.faturaAdres}</p>
          )}
          {order.takipToken && (
            <p className="break-all text-xs text-muted-foreground">
              Takip anahtarı: {order.takipToken}
            </p>
          )}
        </CardContent>
      </Card>

      {!user && !claimed && order.email && order.takipToken && (
        <Card>
          <CardHeader>
            <CardTitle>İsterseniz hesap açın</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Zorunlu değil. Şifre belirlerseniz sipariş {order.email} hesabına bağlanır.
            </p>
            <div className="space-y-2">
              <Label htmlFor="parola">Şifre</Label>
              <Input id="parola" type="password" value={parola} onChange={(event) => setParola(event.target.value)} />
            </div>
            <Button disabled={busy || parola.length < 6} onClick={createAccount}>
              Hesap oluştur
            </Button>
          </CardContent>
        </Card>
      )}

      {user && !claimed && order.takipToken && (
        <Button variant="outline" disabled={busy} onClick={claimExisting}>
          Siparişi hesabıma bağla
        </Button>
      )}

      <Button asChild>
        <Link href={ROUTES.home}>{LABELS.continueShopping}</Link>
      </Button>
    </div>
  );
}
