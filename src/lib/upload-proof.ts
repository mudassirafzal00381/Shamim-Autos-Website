import { MAX_PROOF_BYTES, PICTURE_TYPES } from '@/config/uploads';
import { OFFLINE, SERVER_PROBLEM } from './action-result';
import { shrinkImage } from './shrink-image';

const TOO_LARGE = 'That file is larger than 4 MB. Choose a smaller one.';

type Upload = { number: string; key?: string; file: File; reference: string };

/** Why a chosen file cannot be sent, said before the order is placed. Null when it is fine. */
export async function proofFileProblem(file: File): Promise<string | null> {
  if (!PICTURE_TYPES.split(',').includes(file.type)) return 'Use a JPG, PNG or WebP picture.';
  try {
    (await createImageBitmap(file)).close();
  } catch {
    return 'This picture could not be opened. Choose another one.';
  }
  return file.size > MAX_PROOF_BYTES && (await shrinkImage(file)).size > MAX_PROOF_BYTES ? TOO_LARGE : null;
}

/** Sends a payment screenshot. Always answers; it never throws. */
export async function uploadProof({
  number,
  key,
  file,
  reference,
}: Upload): Promise<{ ok: boolean; message?: string }> {
  const picture = await shrinkImage(file);
  if (picture.size > MAX_PROOF_BYTES) return { ok: false, message: TOO_LARGE };
  const body = new FormData();
  body.set('number', number);
  if (key) body.set('key', key);
  body.set('reference', reference);
  body.set('file', picture, file.name);
  try {
    const response = await fetch('/api/orders/proof', { method: 'POST', body });
    // The host itself may refuse a large file, and its answer is not ours.
    return await response.json().catch(() => ({
      ok: false,
      message: response.status === 413 ? TOO_LARGE : SERVER_PROBLEM.message,
    }));
  } catch {
    return { ok: false, message: OFFLINE };
  }
}
