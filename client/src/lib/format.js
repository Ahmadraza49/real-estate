const trim = (n) => String(Number(n.toFixed(2)));

export function formatPrice(n) {
  if (n >= 1e7) return `Rs ${trim(n / 1e7)} Crore`;
  if (n >= 1e5) return `Rs ${trim(n / 1e5)} Lakh`;
  return `Rs ${n.toLocaleString("en-PK")}`;
}

export const formatArea = (n) => `${n.toLocaleString("en-US")} sq ft`;

export const TYPE_LABELS = {
  house: "House",
  apartment: "Apartment",
  villa: "Villa",
  plot: "Plot",
  commercial: "Commercial",
};
