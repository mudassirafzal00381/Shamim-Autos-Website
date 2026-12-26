# Media and brand files

## Action needed: ask the designer for a transparent logo

The master, `public/brand/logo.jpeg`, has a solid black background and no transparency. It also has cropping flaws: a grey patch top right, small marks on the right edge and a green sliver bottom right.

**Please ask for:** the original vector file (AI, SVG or PDF), or a transparent PNG at least 3000px wide.

Until it arrives, the site places the logo **only on black or near-black surfaces**. The files below are computer-made cut-outs: the black was turned into transparency, so dark details inside the artwork are see-through and it looks wrong on light backgrounds.

## Every picture and video on the site

The site is finished without them: panels show technical drawings, tiles show line icons, and the hero shows the car on a dark workshop floor. Real pictures make the biggest difference. **If you can only do five things, do these, in this order:** product photos, the hero picture, the two home page panels, three finished cars with before and after, and one picture for each category.

### Rules for every photo

- **Hold the phone still and wipe the lens.** A sharp phone photo beats a blurred camera photo.
- **Dark and calm behind, light on the subject.** The site is dark, so photos on a black or dark grey background look at home. Clear the tools and boxes away.
- **No text, prices, watermarks or phone numbers in the picture.** The site adds words itself, and they stay readable on a phone.
- **Only your own photos,** or ones you have the right to use. No pictures from Google or other shops.
- **Cover number plates.** Show faces only with permission.
- **JPG, PNG or WebP.** You need not make files smaller: the admin shrinks big photos, and the site sends each phone the right size. Bigger than the size below is fine, smaller is not.
- Fill in the description when the admin asks for one. Say what the picture shows: "Front brake pads for Corolla, with the clips". Google and blind visitors use it.

### Home page

Under **Content → Home page**.

| Slot | Size | What works best |
|---|---|---|
| **Hero picture** | 2400×1350, sideways | Dark workshop or car detail: a headlight in the dark, an engine lit from one side, a hand on a wrench. **Keep the left half dark and empty**, because the headline sits there. On phones the middle is shown, so do not put the subject at the very edge. No faces, no text. |
| **Hero video** | 1920×1080, 10 to 15 s, no sound, under 3 MB, MP4 | Dark workshop close-ups: oil pouring, sparks on the lathe, lights switching on, a slow move along a car. Three or four slow shots. The end should look like the start, because it plays again and again. No faces, no text, no fast cuts. Shown on computers only; phones see the hero picture. |
| **Same video as WebM** | Same video | Optional, smaller file. On Cloudinary, change `.mp4` at the end of the address to `.webm`. |
| **Spare parts panel** | 1600×1200 | An engine or a brake disc close-up with a dark background. Metal that shines. |
| **Decoration panel** | 1600×1200 | A car interior at night with the ambient lights on |
| **Brand logos** | 400 px wide or more, transparent PNG | The logo in one light colour, no box behind it. Only brands you sell and may show. |

### Shop

| Slot | Size | Where | What works best |
|---|---|---|---|
| **Product, first picture** | 1200×1200, square | The product's **Pictures**, first in the row | The whole part, from the front and a little above, filling most of the square, on a plain dark or neutral background. Use the **same background and light for all products**: that alone makes a shop look professional. |
| **Product, more pictures** | 1200×1200, square, 3 to 5 | Same place | The back, the connector or thread, **the part number on the part**, the box, everything that is included, and the part on a car. These answer questions before customers ask, and prevent returns. |
| **Product video** | A link | **Video link** in the product | 15 to 30 s: a light switching on, a panel being used |
| **Category picture** | 1200×1500, upright | **Categories** → Picture | One typical product, large, on a dark background. The name sits at the bottom, so keep that part calm. |
| **Category banner** | 1800×600, wide (3 to 1) | **Categories** → Banner | A row of parts, or a close-up. The heading sits on the left. |
| **Brand logo** | 400 px wide or more, transparent PNG | **Brands** → Logo | As above |

### Services, finished cars and gallery

| Slot | Size | Where | What works best |
|---|---|---|---|
| **Service picture** | 1200×1600, upright | **Content → Services** | Hands at work: oil being poured, a part on the lathe, a light being fitted. Your own workshop, not a stock photo. |
| **Service hover video** | 720×960 or larger, 3 to 6 s, no sound, under 2 MB, MP4 | Same place | The same scene, moving. Computers only. |
| **Finished car, after** | 1600×900, sideways | **Content → Lookbook** → Main picture | The whole car or the whole interior, clean, in the evening with the lights on |
| **Finished car, before** | 1600×900, sideways | Same place → Before picture | **From exactly the same place and height as the after picture.** Mark the spot on the floor. The slider only works when both line up. |
| **More pictures of a car** | 1600×1200 | Same place | Details: a seam, a light, the switch |
| **Shop and workshop photos** | 1600×1200 or larger | **Content → Gallery** | The front of the shop with its sign, full shelves, the workshop, the lathe. Tidy up first. Different shapes are fine here. |
| **Short videos** | MP4, under 30 s and 10 MB, with a still picture | Same place. Upload to Cloudinary's Media Library and paste the address. | One job from start to end, sped up. Upright phone videos are fine. |

### About, tips and sharing

| Slot | Size | Where | What works best |
|---|---|---|---|
| **About page background** | 2000×1000, sideways | **Content → About page** | The front of the shop in the evening. If empty, the first shop picture from the gallery is used. |
| **Team photo** | 800×1000, upright | Same place | Head and shoulders, looking at the camera, the same wall behind everyone. Ask each person first. |
| **Article cover** | 1600×900, sideways | **Content → Car care tips** | What the article is about, close: worn brake pads next to new ones |
| **Picture when a link is shared** | 1200×630 | Made by itself | Nothing to do. The site draws one for each product, article and finished car, using its photo. |

### Fifteen good product photos in an hour

1. Stand near a window or an open shop door, out of direct sun.
2. Lay a sheet of black or dark grey card on a table and bend it up against the wall, so there is no edge behind the part.
3. Clean the part. Put the phone on a stand or a stack of boxes.
4. Do not move the phone. Change only the part.
5. Take the front, the back and the part number of each one, then go on to the next.

## Files

Everything except the master is generated. Run `pnpm brand:assets` after replacing the master, then check the results by eye, because the crop positions are set for this exact file.

| File | Use |
|---|---|
| `public/brand/logo.jpeg` | Master. Do not edit. |
| `public/brand/logo-full.png`, `.webp` | Header, footer, emails |
| `public/brand/logo-mark.png`, `.webp` | Car and gear only |
| `public/brand/icon-192.png`, `icon-512.png` | App icons |
| `src/app/favicon.ico`, `apple-icon.png` | Browser tab and phone home screen |
| `src/app/opengraph-image.png` | Picture shown when a link is shared (1200×630) |
| `public/placeholders/{products,categories,services,gallery,journal,looks}/*.webp` | Sample pictures: 3D models of generic parts, drawn and lit in `scripts/studio`. Made by `pnpm demo:pictures` (`--missing` makes only the new ones). They go once real photos are uploaded. |
| `public/brand/world-*.webp`, `story.webp` | The two halves and the lathe on the home page, from the same studio. Real photos can replace them. |
| `src/components/brand/CarLine.tsx` | Car outline, traced by hand over the master |

The small icons use the logo's "S", not the car. The car is six times wider than it is tall and disappears at 16px.
