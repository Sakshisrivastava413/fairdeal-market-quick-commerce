"use client";

import { useMemo } from "react";
import { getUsers, resolvePersona, selectOrderHistory } from "@fairdeal/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useHydrated, useOrderHistory, usePersona, useShop, useShopActions } from "@/lib/hooks";
import { ProfileHeader } from "./profile-header";
import { ShopperSwitcher, type ShopperInfo } from "./shopper-switcher";
import { OrderHistory } from "./order-history";
import { ResetDemo } from "./reset-demo";

/** Screen composition only: reads the store, then passes data and callbacks down to the sections. */
export function ProfileScreen() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-36" />
        <Skeleton className="h-48" />
      </div>
    );
  }
  return <Profile />;
}

/** Every shopper's persona and cart count, for the switcher. */
function useShoppers(): ShopperInfo[] {
  const currentUserId = useShop((s) => s.currentUserId);
  const carts = useShop((s) => s.carts);
  const placedOrders = useShop((s) => s.placedOrders);
  return useMemo(
    () =>
      getUsers().map((user) => ({
        user,
        persona: resolvePersona(selectOrderHistory({ currentUserId: user.id, carts, placedOrders }, user.id)),
        cartCount: (carts[user.id] ?? []).reduce((n, l) => n + l.quantity, 0),
        active: user.id === currentUserId,
      })),
    [currentUserId, carts, placedOrders],
  );
}

function Profile() {
  const user = useCurrentUser();
  const persona = usePersona();
  const history = useOrderHistory();
  const shoppers = useShoppers();
  const { switchUser, resetDemo } = useShopActions();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-28 pt-6 sm:px-6 lg:pb-16">
      <ProfileHeader user={user} persona={persona} />
      <ShopperSwitcher shoppers={shoppers} onSwitch={switchUser} />
      <OrderHistory orders={history} />
      <ResetDemo onReset={resetDemo} />
    </div>
  );
}
