import type { MembershipPlan } from "@/types";

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    slug: "bronze",
    name: "Bronze",
    badge: "OFF-PEAK",
    price: 10,
    displayPrice: "10",
    duration: 30,
    summary: "Ideal for morning runners, swimmers, and weekday court players.",
    perks: [
      "Off-peak access (5:30 AM – 4:00 PM)",
      "Olympic pool & track access",
      "2 guest passes per month",
    ],
  },
  {
    slug: "silver",
    name: "Silver",
    badge: "ALL-DAY",
    price: 25,
    displayPrice: "25",
    duration: 30,
    summary:
      "Full-day access to all 12 sports, group conditioning, and weekend leagues.",
    perks: [
      "All-day access (5:30 AM – 11:00 PM)",
      "Unlimited group conditioning",
      "4 guest passes per month",
    ],
  },
  {
    slug: "gold",
    name: "Gold",
    badge: "Most popular",
    price: 50,
    displayPrice: "50",
    duration: 30,
    summary:
      "Complete all-access pass with priority court bookings and recovery lounge.",
    perks: [
      "Unlimited 24/7 all-arena access",
      "4 pro coaching sessions / month",
      "Cryotherapy & recovery suite",
      "Priority tournament entry",
    ],
  },
];

export const UPI_ID = "suyash2q@okicici";
export const UPI_PAYEE_NAME = "Suyash";

export function getPlan(slug: string): MembershipPlan | undefined {
  return MEMBERSHIP_PLANS.find((plan) => plan.slug === slug);
}

export function getUpiUri(plan: MembershipPlan): string {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_PAYEE_NAME,
    am: plan.displayPrice,
    cu: "INR",
    tn: `${plan.name} Membership`,
  });
  return `upi://pay?${params.toString()}`;
}
