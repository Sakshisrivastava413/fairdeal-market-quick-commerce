import usersData from "../data/users.json";
import type { Order, User } from "../types";
import { priceLines, toOrderLines } from "./pricing";

interface SeedOrder {
  id: string;
  userId: string;
  placedAt: string;
  lines: { variantId: string; quantity: number }[];
}

const users = usersData.users as User[];

/**
 * Seed Orders store only Variants and quantities. Prices are snapshotted from the
 * catalog when loaded, which is equivalent to placement time because the
 * catalog is static. Seed Orders never carried a Coupon.
 */
const seedOrders: Order[] = (usersData.seedOrders as SeedOrder[]).map((seed) => {
  const lines = toOrderLines(seed.lines);
  return {
    id: seed.id,
    userId: seed.userId,
    placedAt: seed.placedAt,
    status: "placed",
    lines,
    summary: priceLines(lines, { isFirstOrder: false }),
  };
});

export const DEFAULT_USER_ID = "aarav";

export const getUsers = (): User[] => users;
export const getUser = (id: string): User | undefined => users.find((u) => u.id === id);

/** A User's seed Orders, newest first. */
export const getSeedOrders = (userId: string): Order[] =>
  seedOrders
    .filter((o) => o.userId === userId)
    .sort(newestFirst);

export const firstName = (user: User): string => user.name.split(" ")[0] ?? user.name;

/** Sorts by placement time. Compares instants, so mixed time-zone offsets are safe. */
export const newestFirst = (a: Order, b: Order): number =>
  Date.parse(b.placedAt) - Date.parse(a.placedAt);
