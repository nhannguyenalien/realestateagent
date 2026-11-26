export type ListingType = "sale" | "rent";

// The add-listing form posts the Vietnamese option text; API clients send "sale" or "rent".
export function parseListingType(value: unknown): ListingType | null {
  const v = typeof value === "string" ? value.trim().toLowerCase().normalize("NFC") : "";
  if (v === "rent" || v === "cho thuê") return "rent";
  if (v === "sale" || v === "bán") return "sale";
  return null;
}

import { listingText } from "./listing-text";

type Listing = { listingType?: string };

export function listingLabel(p: Listing, language = "en") {
  const text = listingText(language);
  return p.listingType === "rent" ? text.forRent : text.forSale;
}

// Rent prices are monthly.
export function pricePeriod(p: Listing, language = "en") {
  return p.listingType === "rent" ? listingText(language).perMonth : "";
}
