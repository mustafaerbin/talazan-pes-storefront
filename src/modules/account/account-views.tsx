"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContentSkeleton, ProductGridSkeleton } from "@/components/ui/skeleton-loaders";
import { LABELS, ROUTES } from "@/config/constants";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useAuthStore, useOrdersStore } from "@/hooks/use-auth-store";
import { useSidePanelStore } from "@/hooks/use-side-panel-store";
import { useFirmaId } from "@/hooks/use-firma-id";
import { getApiErrorMessage } from "@/api/client";
import { accountService } from "@/services/account.service";
import { storeService } from "@/services/store.service";
import { formatPhoneInput, isPhoneValid } from "@/lib/phone";
import { toast } from "sonner";
import { AccountShell } from "@/components/account/account-shell";
import { OrderHistoryList } from "@/components/account/order-history-list";

const profileSchema = z.object({
  ad: z.string().min(2),
  soyad: z.string().min(2),
  email: z.string().email(),
  telefon: z
    .string()
    .optional()
    .refine((value) => !value?.trim() || isPhoneValid(value), "Geçerli bir telefon numarası girin"),
});

type ProfileForm = z.infer<typeof profileSchema>;

export function AccountProfile() {
  const router = useRouter();
  const { user, isHydrated } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isHydrated && !user) {
      router.push(ROUTES.login);
    }
  }, [isHydrated, user, router]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => accountService.getProfile(),
    enabled: !!user,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (profile) {
      reset({
        ad: profile.ad ?? "",
        soyad: profile.soyad ?? "",
        email: profile.email ?? "",
        telefon: formatPhoneInput(profile.telefon ?? ""),
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: accountService.updateProfile,
    onSuccess: () => {
      toast.success("Profil güncellendi");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  if (!isHydrated || !user) return <ContentSkeleton />;

  return (
    <AccountShell>
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{LABELS.account}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{LABELS.updateProfile}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <ContentSkeleton />
          ) : (
            <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-ad">{LABELS.firstName}</Label>
                  <Input id="profile-ad" autoComplete="given-name" {...register("ad")} />
                  {errors.ad && (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.ad.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-soyad">{LABELS.lastName}</Label>
                  <Input id="profile-soyad" autoComplete="family-name" {...register("soyad")} />
                  {errors.soyad && (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.soyad.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">{LABELS.email}</Label>
                <Input id="profile-email" autoComplete="email" {...register("email")} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-telefon">{LABELS.phone}</Label>
                <PhoneInput id="profile-telefon" autoComplete="tel" {...register("telefon")} />
                {errors.telefon && (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.telefon.message}
                  </p>
                )}
              </div>
              <Button type="submit" disabled={isSubmitting || mutation.isPending}>
                {mutation.isPending ? "Kaydediliyor…" : LABELS.save}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
    </AccountShell>
  );
}

export function OrdersView() {
  const router = useRouter();
  const { user, isHydrated } = useAuthStore();
  const orders = useOrdersStore((s) => s.orders);

  useEffect(() => {
    if (isHydrated && !user) router.push(ROUTES.login);
  }, [isHydrated, user, router]);

  if (!isHydrated) return <ContentSkeleton />;

  return (
    <AccountShell>
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{LABELS.orders}</h1>
      <OrderHistoryList orders={orders} />
    </div>
    </AccountShell>
  );
}

export function FavoritesView() {
  const router = useRouter();
  const firmaId = useFirmaId();
  const { user, isHydrated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: favoriteIds = [], isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => accountService.getFavorites(),
    enabled: !!user,
  });

  const { data: allProducts } = useQuery({
    queryKey: ["products-for-favorites", firmaId],
    queryFn: async () => {
      const { items } = await storeService.getProducts(firmaId, { size: 100 });
      return items;
    },
    enabled: favoriteIds.length > 0,
  });

  const products = (allProducts ?? []).filter((p) => favoriteIds.includes(p.id));

  useEffect(() => {
    if (isHydrated && !user) router.push(ROUTES.login);
  }, [isHydrated, user, router]);

  const { addProduct } = useAddToCart();
  const removeMutation = useMutation({
    mutationFn: accountService.removeFavorite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  if (!isHydrated || !user) return <ProductGridSkeleton count={4} />;

  return (
    <AccountShell>
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{LABELS.favorites}</h1>
      {isLoading ? (
        <ProductGridSkeleton count={4} />
      ) : favoriteIds.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="text-muted-foreground">{LABELS.emptyFavorites}</p>
            <Button asChild variant="outline">
              <Link href={ROUTES.home}>{LABELS.continueShopping}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite
              onAddToCart={addProduct}
              onToggleFavorite={() => removeMutation.mutate(product.id)}
            />
          ))}
        </div>
      )}
    </div>
    </AccountShell>
  );
}

export function AddressesView() {
  const router = useRouter();
  const openAddress = useSidePanelStore((s) => s.openAddress);
  const { user, isHydrated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => accountService.getAddresses(),
    enabled: !!user,
  });

  useEffect(() => {
    if (isHydrated && !user) router.push(ROUTES.login);
  }, [isHydrated, user, router]);

  const deleteMutation = useMutation({
    mutationFn: accountService.deleteAddress,
    onSuccess: () => {
      toast.success("Adres silindi");
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  if (!isHydrated) return <ContentSkeleton />;

  return (
    <AccountShell>
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-foreground">{LABELS.addresses}</h1>
        <Button type="button" onClick={openAddress}>{LABELS.addAddress}</Button>
      </div>

      {isLoading ? (
        <ContentSkeleton />
      ) : addresses.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="text-muted-foreground">Kayıtlı adresiniz yok.</p>
            <Button type="button" onClick={openAddress}>
              {LABELS.addAddress}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <Card key={addr.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{addr.baslik}</p>
                  {addr.varsayilan && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                      {LABELS.defaultAddress}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {addr.ad} {addr.soyad} · {addr.telefon}
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {addr.mahalle ? `${addr.mahalle}, ` : ""}
                  {addr.adresSatiri}
                  <br />
                  {addr.ilce}/{addr.il}
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    if (!addr.id) return;
                    if (window.confirm("Bu adresi silmek istediğinize emin misiniz?")) {
                      deleteMutation.mutate(addr.id);
                    }
                  }}
                >
                  {LABELS.delete}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
    </AccountShell>
  );
}
