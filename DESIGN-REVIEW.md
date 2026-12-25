# Design review

A strict review of 19 pages at 390 and 1440 px on 2026-12-24, before and after the fixes. Scores are out of 10 and are a designer's judgement, not a measurement. Motion was judged from the running site; the screenshots show it at rest.

## Scores, before → after

| Page | Hierarchy | Spacing | Typography | Colour | Imagery | Motion | Custom and expensive | Average |
|---|---|---|---|---|---|---|---|---|
| Home | 7 → 8 | 7 → 8 | 8 → 9 | 7 → 9 | 3 → 8 | 7 → 8 | 5 → 8 | 6.3 → 8.3 |
| Shop | 6 → 8 | 7 → 8 | 7 → 8 | 4 → 8 | 2 → 8 | 7 → 7 | 4 → 8 | 5.3 → 7.9 |
| Category (Lighting) | 6 → 8 | 6 → 8 | 7 → 8 | 5 → 8 | 2 → 8 | 7 → 7 | 4 → 8 | 5.3 → 7.9 |
| Product | 5 → 8 | 6 → 8 | 8 → 8 | 6 → 8 | 2 → 8 | 7 → 7 | 4 → 8 | 5.4 → 7.9 |
| Search | 6 → 7 | 7 → 8 | 7 → 8 | 4 → 8 | 2 → 8 | 7 → 7 | 4 → 7 | 5.3 → 7.6 |
| Services | 5 → 8 | 6 → 8 | 7 → 8 | 6 → 8 | 2 → 8 | 7 → 7 | 4 → 8 | 5.3 → 7.9 |
| Oil change | 6 → 8 | 6 → 8 | 7 → 8 | 5 → 8 | 2 → 7 | 7 → 7 | 4 → 7 | 5.3 → 7.6 |
| Turning work | 6 → 8 | 6 → 8 | 7 → 9 | 5 → 8 | 2 → 9 | 7 → 7 | 4 → 8 | 5.3 → 8.1 |
| Decoration and installation | 6 → 8 | 6 → 7 | 7 → 8 | 5 → 8 | 2 → 8 | 7 → 7 | 4 → 8 | 5.3 → 7.7 |
| Lookbook | 6 → 8 | 6 → 8 | 7 → 8 | 6 → 8 | 2 → 7 | 7 → 7 | 4 → 7 | 5.4 → 7.6 |
| Gallery | 5 → 7 | 6 → 8 | 7 → 8 | 6 → 8 | 1 → 7 | 7 → 7 | 3 → 7 | 5.0 → 7.4 |
| About | 5 → 8 | 6 → 8 | 7 → 8 | 6 → 8 | 2 → 6 | 7 → 7 | 4 → 7 | 5.3 → 7.4 |
| Contact | 7 → 7 | 7 → 7 | 7 → 8 | 7 → 8 | 5 → 5 | 6 → 6 | 5 → 6 | 6.3 → 6.7 |
| Questions | 5 → 8 | 6 → 8 | 7 → 8 | 7 → 8 | 5 → 5 | 6 → 6 | 5 → 7 | 5.9 → 7.1 |
| Car care tips | 6 → 8 | 6 → 8 | 7 → 8 | 6 → 8 | 2 → 8 | 6 → 7 | 4 → 8 | 5.3 → 7.9 |
| Article | 7 → 8 | 7 → 8 | 7 → 8 | 7 → 8 | 2 → 8 | 6 → 6 | 5 → 7 | 5.9 → 7.6 |
| Track order | 7 → 7 | 7 → 7 | 7 → 7 | 7 → 8 | 5 → 5 | 6 → 6 | 5 → 6 | 6.3 → 6.6 |
| Cart | 7 → 8 | 7 → 7 | 7 → 8 | 6 → 8 | 3 → 8 | 8 → 8 | 5 → 7 | 6.1 → 7.7 |
| Checkout | 7 → 8 | 6 → 7 | 7 → 8 | 7 → 8 | 5 → 6 | 7 → 7 | 6 → 7 | 6.4 → 7.3 |

No page gets a 9 for "custom and expensive", because nothing on the site shows the real shop, its people or its work yet. Real photos are the only thing that closes that gap. The list of pictures to take is in [MEDIA.md](MEDIA.md).

## The ten issues and what was done

1. **Interface icons used as product photos.** Every part showed the same enlarged icon. Now each kind of part is modelled in 3D and photographed in one lighting setup: black, chrome and lime.
2. **Neon everywhere.** Buttons, stars, tabs, badges and prices all shouted. Lime now marks the main action, prices of services and small accents. Card buttons, stars, tabs and stock labels are quiet.
3. **A small green label above every heading.** Removed, except the oil change time, which is information.
4. **Numbers as decoration** (01, 02, "Step 03"). Removed. Numbers stay only where they match the car drawing and in the checkout.
5. **The same boxed icon card for everything,** often with an empty corner. Replaced by wide service banners, ruled lists, a line of steps and picture grids without holes.
6. **Sample content on show:** "Sample" team and timeline entries, a wall of brand names the shop never confirmed. Hidden until real ones exist.
7. **The same car outline as filler.** It stays in the hero and the machine section; elsewhere there are pictures.
8. **Crowded product cards, and a buy button below the fold.** Price, stock and buttons now come first, then the fit checker, delivery and part numbers. Red filled badges became small red text.
9. **The WhatsApp button covered content.** It is smaller, dark, does not pulse, and sits in the margin on computers.
10. **Phones had to scroll too far, and the hero was cluttered.** Footer groups fold, the machine cards swipe, fewer looks are repeated, and the strips and "Scroll" cue are gone. On phones the home page is 15% shorter and the About page 34%.

Also found and fixed: pictures with a hard edge behind service titles, "&" alone on a line, unclear product summaries ("Rear · 4"), and "Until 11:59 pm" for a shop that is open all day.

## Still visible

- All pictures are computer renders of generic parts, not the shop's stock.
- About, Contact and Track order are plain. A photo of the shop front and the team would help most.
- On phones the WhatsApp button still floats over the right edge of the content.

## Before and after

Left is before, right is after.

![Home](docs/design-review/home-desktop.jpg)
![Shop](docs/design-review/shop.jpg)
![Product](docs/design-review/product.jpg)
![Services](docs/design-review/services.jpg)
![Turning work](docs/design-review/turning.jpg)
![Gallery](docs/design-review/gallery.jpg)

On a phone: home before and after, then the shop before and after.

![Phone](docs/design-review/phone.jpg)
