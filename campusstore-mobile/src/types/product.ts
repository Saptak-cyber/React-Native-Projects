export type Product = {
  id: string;
  /** Matches the id of a Category. */
  category_id: string;
  name: string;
  /** Rupees, stored as a number. The ₹ sign is added in the UI. */
  price: number;
  /** Pack size such as "200 pages", not a stock count. */
  quantity: string;
  image: string;
};
