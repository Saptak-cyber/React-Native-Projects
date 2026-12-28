export type Category = {
  /** Numeric in the database, kept as a string here because route params are strings. */
  id: string;
  name: string;
  image: string;
};
