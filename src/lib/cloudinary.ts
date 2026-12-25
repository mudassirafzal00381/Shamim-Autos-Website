const IMAGE = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;
const VIDEO = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/;

export const isCloudinaryImage = (src: unknown): src is string => typeof src === 'string' && IMAGE.test(src);

/**
 * Asks Cloudinary for the picture at the width the screen needs, in the best format the browser takes, at a
 * quality it chooses. `c_limit` never enlarges a small original. Other addresses are returned unchanged.
 */
export const cloudinaryImage = (src: string, width: number) =>
  src.replace(IMAGE, `$1f_auto,q_auto,c_limit,w_${width}/$2`);

/** The same for an uploaded video: a phone gets a smaller file than a computer. */
export const cloudinaryVideo = (src: string, width: number) =>
  src.replace(VIDEO, `$1f_auto:video,q_auto,c_limit,w_${width}/$2`);

/** Two sizes, in the order `<source media>` needs them. One entry when the video is not on Cloudinary. */
export const videoSources = (src: string) =>
  VIDEO.test(src)
    ? [
        { src: cloudinaryVideo(src, 640), media: '(max-width: 767px)' },
        { src: cloudinaryVideo(src, 1280), media: undefined },
      ]
    : [{ src, media: undefined }];
