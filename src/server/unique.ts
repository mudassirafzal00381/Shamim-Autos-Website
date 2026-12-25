import 'server-only';
import { Prisma } from '@/generated/prisma/client';

export const isUniqueClash = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

/**
 * For "make it if it is not there yet". Prisma often does that in two steps, so of two requests at the same moment
 * the slower one fails. By then the record exists, and trying again finds it. Not for use inside a transaction:
 * the first failure ends that.
 */
export async function onceMore<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (isUniqueClash(error)) return run();
    throw error;
  }
}
