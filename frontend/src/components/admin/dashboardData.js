export const metricRanges = {
  "30d": {
    users: "1,284",
    orders: "486",
    revenue: "$142,860 gross revenue",
  },
  "7d": {
    users: "1,284",
    orders: "124",
    revenue: "$36,420 gross revenue",
  },
  qtd: {
    users: "1,284",
    orders: "1,342",
    revenue: "$398,110 gross revenue",
  },
};

export const revenueWeeks = [
  { week: "W1", value: "$14k", height: 46, color: "bg-sand" },
  { week: "W2", value: "$16k", height: 54, color: "bg-sand" },
  { week: "W3", value: "$15k", height: 50, color: "bg-sand" },
  { week: "W4", value: "$19k", height: 66, color: "bg-olive/80" },
  { week: "W5", value: "$18k", height: 62, color: "bg-olive/80" },
  { week: "W6", value: "$21k", height: 74, color: "bg-olive" },
  { week: "W7", value: "$20k", height: 70, color: "bg-olive" },
  { week: "W8", value: "$24k", height: 88, color: "bg-light-primary" },
];

export const categoryMix = [
  { name: "Outerwear", share: 38, color: "bg-light-primary" },
  { name: "Trousers", share: 27, color: "bg-olive" },
  { name: "Shirts", share: 22, color: "bg-sand" },
  { name: "Knitwear", share: 13, color: "bg-light-outline" },
];

export const recentOrders = [
  {
    id: "RW-8492",
    client: "Tariq Al-Mansoor",
    pieces: "Linen Overshirt, Wool Trousers",
    total: 425,
    status: "processing",
    date: "Dec 16",
  },
  {
    id: "RW-8491",
    client: "Julian Vance",
    pieces: "Double-Faced Overcoat",
    total: 490,
    status: "shipped",
    date: "Dec 16",
  },
  {
    id: "RW-8490",
    client: "Sami Haddad",
    pieces: "Fine Merino Crewneck (Olive)",
    total: 165,
    status: "delivered",
    date: "Dec 15",
  },
  {
    id: "RW-8489",
    client: "Daniel Lindqvist",
    pieces: "Brushed Field Jacket, Poplin Shirt",
    total: 505,
    status: "shipped",
    date: "Dec 15",
  },
  {
    id: "RW-8488",
    client: "Omar Farooq",
    pieces: "Cashmere Turtleneck, Scarf",
    total: 330,
    status: "delivered",
    date: "Dec 14",
  },
];

export const directoryMembers = [
  {
    name: "Tariq Al-Mansoor",
    detail: "tariq@almansoor.co · 6 orders",
    badge: "VIP",
    badgeStyle: "bg-olive-tint text-on-olive-tint",
  },
  {
    name: "Julian Vance",
    detail: "j.vance@atelier.io · 3 orders",
    badge: "Member",
    badgeStyle: "bg-light-surface-container text-light-on-surface",
  },
  {
    name: "Karim Mansour",
    detail: "karim@rawaj.studio · Admin",
    badge: "Staff",
    badgeStyle: "bg-sand-light text-on-sand-light",
  },
];

export const catalogHighlights = [
  {
    name: "Relaxed Linen Overshirt",
    detail: "Shirts · $185 · 18 units",
    badge: "Active",
    badgeStyle: "bg-olive-tint text-on-olive-tint",
  },
  {
    name: "Pleated Wool Trousers",
    detail: "Trousers · $240 · 24 units",
    badge: "Active",
    badgeStyle: "bg-olive-tint text-on-olive-tint",
  },
  {
    name: "Double-Faced Overcoat",
    detail: "Outerwear · $490 · 2 units",
    badge: "Restock",
    badgeStyle: "bg-sand-light text-on-sand-light",
  },
];
