import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LABELS, ROUTES } from "@/config/constants";
import { formatPrice } from "@/lib/utils";
import {
  OrderStatusBadge,
  orderFulfillmentLabel,
  orderFulfillmentTone,
} from "@/components/account/order-status-badge";
import type { LocalOrder } from "@/types/api";

export function OrderHistoryList({ orders }: { orders: LocalOrder[] }) {
  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-muted-foreground">{LABELS.emptyOrders}</p>
          <Button asChild variant="outline">
            <Link href={ROUTES.home}>{LABELS.continueShopping}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order.siparisNo}>
          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium">
                  {LABELS.orderNumber}: {order.siparisNo}
                </p>
                <p className="text-sm text-muted-foreground">
                  {new Date(order.tarih).toLocaleDateString("tr-TR")} · {order.urunSayisi} ürün
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 text-right">
                <p className="font-semibold">{formatPrice(order.tutar)}</p>
                <OrderStatusBadge label={order.durum} tone="warning" />
                <OrderStatusBadge
                  label={orderFulfillmentLabel(order.siparisDurum)}
                  tone={orderFulfillmentTone(order.siparisDurum)}
                />
              </div>
            </div>
            {order.kalemler && order.kalemler.length > 0 && (
              <ul className="space-y-2 border-t border-border pt-3">
                {order.kalemler.map((kalem, index) => {
                  const urunId = kalem.firmaUrunId;
                  const href = urunId
                    ? `${ROUTES.product(kalem.slug ?? String(urunId))}#degerlendirmeler`
                    : undefined;
                  const teslimEdildi = order.siparisDurum === "TESLIM_EDILDI";
                  return (
                    <li key={`${order.siparisNo}-${urunId ?? index}`} className="flex items-center justify-between gap-3 text-sm">
                      <span className="line-clamp-1">{kalem.urunIsim}</span>
                      {href && teslimEdildi && (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={href}>Değerlendir</Link>
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}