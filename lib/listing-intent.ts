import type { ListingType } from "./listing-type";

// Phrases that contain "bán" but do not mean "for sale": radius, peninsula, trading, Spain.
const notSale = /bán kính|ban kinh|bán đảo|ban dao|buôn bán|buon ban|bán buôn|bán lẻ|tây ban nha|tay ban nha/g;

const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, "u");

// Vietnamese typed without accents only counts inside a phrase: "ban" alone is also "bạn", "thue" alone is also "thuế".
const sale = words("bán|mua|dang ban|rao ban|can ban nha|muon ban nha|for sale|on sale|sale|sell|selling|buy|buying|purchase|à vendre|vente|acheter|venta|comprar");
const rent = words("thuê|mướn|cho thue|can thue|muon thue|dang thue|thue nha|thue can|thue mat bang|gia thue|rent|rental|renting|lease|leasing|to let|louer|loyer|alquiler|alquilar|arriendo|en renta");
// Japanese has no spaces between words.
const saleJapanese = /売買|販売|売り|購入|買い/;
const rentJapanese = /賃貸|借り|家賃/;

/** Which listings the customer asked for, or null when the message names neither or both. */
export function wantedListingType(message: string): ListingType | null {
  const text = message.normalize("NFC").toLowerCase().replace(notSale, " ");
  const wantsSale = sale.test(text) || saleJapanese.test(text);
  const wantsRent = rent.test(text) || rentJapanese.test(text);
  if (wantsSale === wantsRent) return null;
  return wantsRent ? "rent" : "sale";
}
