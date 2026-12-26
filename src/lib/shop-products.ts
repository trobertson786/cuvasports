/**
 * The CUVA Sports shop window.
 *
 * These are concept designs. Nothing here can be bought yet: there is no
 * basket, no checkout and no payment provider. Prices are guide prices in GBP.
 * Change a price, name or description here and the page follows.
 */
export type ShopSection = "hoodies" | "clothing" | "touchline" | "equipment" | "accessories";

export interface ShopProduct {
  id: string;
  name: string;
  detail: string;
  price: number;
  section: ShopSection;
}

export const shopSections: { id: ShopSection; title: string }[] = [
  { id: "hoodies", title: "Hoodies" },
  { id: "clothing", title: "T-shirts and knitwear" },
  { id: "touchline", title: "Touchline" },
  { id: "equipment", title: "Bats and balls" },
  { id: "accessories", title: "Accessories" },
];

/** Product photographs live at /images/shop/{id}.jpg */
export const shopProducts: ShopProduct[] = [
  { id: "hoodie-navy", section: "hoodies", name: "Monogram Hoodie", detail: "Navy, large white monogram", price: 39.99 },
  { id: "hoodie-oxblood", section: "hoodies", name: "Football Hoodie", detail: "Oxblood, small chest monogram", price: 39.99 },
  { id: "hoodie-green", section: "hoodies", name: "Cricket Hoodie", detail: "Green, full CUVA Sports logo", price: 39.99 },

  { id: "tshirt", section: "clothing", name: "Logo T-shirt", detail: "Off-white, navy collar", price: 22.99 },
  { id: "sweatshirt", section: "clothing", name: "Wordmark Sweatshirt", detail: "Oxblood, embroidered wordmark", price: 34.99 },
  { id: "cricket-jumper", section: "clothing", name: "Cricket Jumper", detail: "Cream cable knit, club trim", price: 54.99 },

  { id: "touchline-coat", section: "touchline", name: "Manager's Touchline Coat", detail: "Navy, padded, gold hood lining", price: 79.99 },
  { id: "softshell", section: "touchline", name: "Manager's Softshell", detail: "Navy, gold zip", price: 44.99 },
  { id: "trousers", section: "touchline", name: "Training Trousers", detail: "Navy, gold side piping", price: 34.99 },
  { id: "trainers", section: "touchline", name: "Court Trainers", detail: "Off-white leather, gum sole", price: 119.99 },

  { id: "football", section: "equipment", name: "Football", detail: "Size 5, navy and oxblood", price: 24.99 },
  { id: "cricket-bat", section: "equipment", name: "Cricket Bat", detail: "English willow, full size", price: 329.99 },
  { id: "cricket-ball", section: "equipment", name: "Cricket Ball", detail: "Red leather, gold monogram", price: 24.99 },

  { id: "scarf", section: "accessories", name: "Bar Scarf", detail: "Navy and oxblood knit", price: 24.99 },
  { id: "cap", section: "accessories", name: "Six Panel Cap", detail: "Cricket green, gold piping", price: 19.99 },
  { id: "press-box-set", section: "accessories", name: "Press Box Set", detail: "Reporter's notebook and mug", price: 21.99 },
];
