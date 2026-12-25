import '@testing-library/jest-dom/vitest';

// The database tests place orders and delete records, so they only ever run against this computer.
const address = process.env.DATABASE_URL && URL.parse(process.env.DATABASE_URL);
if (address && !['localhost', '127.0.0.1', '[::1]'].includes(address.hostname))
  throw new Error('DATABASE_URL is not on this computer. Unit tests never touch a live database.');
