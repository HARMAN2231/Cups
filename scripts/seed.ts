import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { cafes, users } from "../lib/db/schema";
import { hashPassword } from "../lib/password";
import { DEFAULT_PAYOUT_PAISE } from "../lib/pass-rules";

const CAFE_PASSWORD = "counter-demo";

const partners = [
  {
    id: "south-yard",
    name: "South Yard",
    shortAddress: "12th Main, Indiranagar",
    city: "Bengaluru",
    address: "12th Main, Indiranagar, Bengaluru",
    description:
      "Filter coffee and espresso in a shaded courtyard off 12th Main. Morning light sits on the stone tables.",
    openingHours: "8:00 AM - 9:00 PM",
    coverImage: "/images/south-yard.jpg",
    cupTenths: 10,
    email: "desk@southyard.example",
  },
  {
    id: "milk-and-rye",
    name: "Milk and Rye",
    shortAddress: "80 Feet Road, Koramangala",
    city: "Bengaluru",
    address: "80 Feet Road, Koramangala, Bengaluru",
    description:
      "A Koramangala counter for cappuccinos and thick toast. The room is small and opens early.",
    openingHours: "7:30 AM - 10:00 PM",
    coverImage: "/images/milk-and-rye.jpg",
    cupTenths: 15,
    email: "desk@milkandrye.example",
  },
  {
    id: "third-pour",
    name: "Third Pour",
    shortAddress: "Lavelle Road",
    city: "Bengaluru",
    address: "Lavelle Road, Bengaluru",
    description:
      "Espresso and a short pastry list, with one quiet table at the back for a single cup.",
    openingHours: "8:30 AM - 8:00 PM",
    coverImage: "/images/third-pour.jpg",
    cupTenths: 20,
    email: "desk@thirdpour.example",
  },
  {
    id: "station-counter",
    name: "Station Counter",
    shortAddress: "Hill Road, Bandra",
    city: "Mumbai",
    address: "Hill Road, Bandra West, Mumbai",
    description:
      "A morning stop on Hill Road. The milk comes out hot, and the window faces the street.",
    openingHours: "7:00 AM - 9:00 PM",
    coverImage: "/images/station-counter.jpg",
    cupTenths: 10,
    email: "desk@stationcounter.example",
  },
  {
    id: "salt-window",
    name: "Salt Window",
    shortAddress: "Wodehouse Road, Colaba",
    city: "Mumbai",
    address: "Wodehouse Road, Colaba, Mumbai",
    description: "A Colaba room with a long window and a short espresso menu.",
    openingHours: "8:00 AM - 11:00 PM",
    coverImage: "/images/salt-window.jpg",
    cupTenths: 15,
    email: "desk@saltwindow.example",
  },
  {
    id: "morning-kiln",
    name: "Morning Kiln",
    shortAddress: "Senapati Bapat Marg, Lower Parel",
    city: "Mumbai",
    address: "Senapati Bapat Marg, Lower Parel, Mumbai",
    description:
      "An early shift cafe in Lower Parel. Concrete, warm wood, and a steady cappuccino.",
    openingHours: "7:00 AM - 8:00 PM",
    coverImage: "/images/morning-kiln.jpg",
    cupTenths: 10,
    email: "desk@morningkiln.example",
  },
];

const passwordHash = hashPassword(CAFE_PASSWORD);

for (const partner of partners) {
  const cafe = {
    id: partner.id,
    name: partner.name,
    shortAddress: partner.shortAddress,
    city: partner.city,
    address: partner.address,
    description: partner.description,
    openingHours: partner.openingHours,
    coverImage: partner.coverImage,
    payoutPaise: DEFAULT_PAYOUT_PAISE,
    cupTenths: partner.cupTenths,
  };
  db.insert(cafes)
    .values(cafe)
    .onConflictDoUpdate({
      target: cafes.id,
      set: cafe,
    })
    .run();

  const existing = db.select().from(users).where(eq(users.email, partner.email)).get();
  if (existing) {
    db.update(users)
      .set({
        passwordHash,
        name: `${partner.name} Desk`,
        role: "cafe",
        cafeId: partner.id,
        phone: null,
      })
      .where(eq(users.id, existing.id))
      .run();
  } else {
    db.insert(users)
      .values({
        id: randomUUID(),
        email: partner.email,
        passwordHash,
        name: `${partner.name} Desk`,
        phone: null,
        role: "cafe",
        cafeId: partner.id,
      })
      .run();
  }
}

console.log("Cafe desk accounts:");
for (const partner of partners) {
  console.log(`  ${partner.email}`);
}
console.log(`Password: ${CAFE_PASSWORD}`);
