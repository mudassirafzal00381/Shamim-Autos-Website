/** Orders and bookings on one page of a customer's account. */
export const ACCOUNT_PAGE = 10;

/** The page in an address. Anything odd is page 1. */
export const pageNumber = (value: unknown) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 && page < 10_000 ? page : 1;
};
