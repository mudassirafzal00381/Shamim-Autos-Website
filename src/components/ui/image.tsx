'use client';

import NextImage, { type ImageLoaderProps, type ImageProps } from 'next/image';
import { cloudinaryImage, isCloudinaryImage } from '@/lib/cloudinary';

const loader = ({ src, width }: ImageLoaderProps) => cloudinaryImage(src, width);

/**
 * Use this instead of `next/image`. Uploaded pictures come straight from Cloudinary at the right width and
 * format; pictures that ship with the site go through Next's own optimiser.
 *
 * `priority` alone only asks for the picture early. Marked as important too, it does not wait behind the scripts
 * on a slow connection. It also gets no blurred stand-in, which browsers count as a picture that waits for the
 * scripts (the shop list fell from 100 to 85 in Lighthouse).
 */
export default function Image({ fetchPriority, ...rest }: ImageProps) {
  const props: ImageProps = rest.priority
    ? { ...rest, fetchPriority: fetchPriority ?? 'high', placeholder: 'empty' }
    : { ...rest, fetchPriority };
  return isCloudinaryImage(props.src) ? <NextImage {...props} loader={loader} /> : <NextImage {...props} />;
}
