import { Building2, Car, Church, Factory, Gem, Hammer, HardHat, Hospital, Hotel, House, Landmark, Leaf, Music, Pickaxe, Plane, RadioTower, School, Server, Ship, ShoppingBag, Sprout, Store, Truck, UtensilsCrossed, Warehouse, Waves, type LucideProps } from "lucide-react";

/** Names to use in SECTORS (src/site/business.ts). Add a lucide icon here when a sector has none. */
const ICONS = {
  factory: Factory, hardhat: HardHat, hammer: Hammer, pickaxe: Pickaxe, sprout: Sprout, leaf: Leaf, hospital: Hospital, tower: RadioTower, hotel: Hotel, restaurant: UtensilsCrossed,
  server: Server, bank: Landmark, building: Building2, house: House, music: Music, school: School, store: Store, shopping: ShoppingBag, truck: Truck, warehouse: Warehouse, ship: Ship, plane: Plane,
  car: Car, water: Waves, jewel: Gem, worship: Church,
} as const;

/** One icon set (lucide), one stroke width (1.75). */
export function SectorIcon({ icon, ...rest }: { icon?: string } & LucideProps) {
  const I = ICONS[icon as keyof typeof ICONS] ?? Building2;
  return <I strokeWidth={1.75} aria-hidden {...rest} />;
}
