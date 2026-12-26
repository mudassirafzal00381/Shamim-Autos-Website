import type { PrismaClient } from '../src/generated/prisma/client';
import {
  ABOUT_DEFAULTS,
  type AboutContent,
  HOME_DEFAULTS,
  PAGES_DEFAULTS,
  type PolicySlug,
} from '../src/lib/content';
import type { RichNode } from '../src/lib/rich-text';
import { slugify } from '../src/lib/utils';

// The site's first copy, written into the CMS so staff can edit every word. Only missing entries are added:
// nothing staff have written is ever overwritten.

/** "text with **bold** and [a link](/shop)" → rich text nodes. */
function inline(text: string): RichNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (link) return { type: 'text', text: link[1], marks: [{ type: 'link', attrs: { href: link[2] } }] };
      if (part.startsWith('**')) return { type: 'text', text: part.slice(2, -2), marks: [{ type: 'bold' }] };
      return { type: 'text', text: part };
    });
}
const paragraph = (text: string): RichNode => ({ type: 'paragraph', content: inline(text) });

/** Lines to an article: "## " and "### " are headings, "- " and "1. " are list items, the rest are paragraphs. */
export function article(source: string): RichNode {
  const content: RichNode[] = [];
  for (const raw of source.trim().split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const heading = /^(##|###) (.+)$/.exec(line);
    const item = /^(-|\d+\.) (.+)$/.exec(line);
    if (heading) {
      const level = heading[1]!.length;
      content.push({ type: 'heading', attrs: { level }, content: inline(heading[2]!) });
    } else if (item) {
      const type = item[1] === '-' ? 'bulletList' : 'orderedList';
      const node: RichNode = { type: 'listItem', content: [paragraph(item[2]!)] };
      const last = content.at(-1);
      if (last?.type === type) last.content!.push(node);
      else content.push({ type, content: [node] });
    } else content.push(paragraph(line));
  }
  return { type: 'doc', content };
}

const ABOUT: AboutContent = {
  ...ABOUT_DEFAULTS,
  sections: [
    {
      title: 'The part and the finish',
      body: 'Most shops sell you a part and wish you luck. We fit it too.\n\nSpare parts on one side. Lights, interiors and wraps on the other. One counter for both.',
    },
    {
      title: 'When the part no longer exists',
      body: 'Some parts are on no shelf. That is what the lathe is for. Bring the old piece. We turn a new one, skim what is worn, or tell you it is not worth saving.',
    },
    {
      title: 'Anywhere in Pakistan',
      body: 'Order online and we send it by courier. Close by? Collect it, or book a time and drive home with it fitted.',
    },
  ],
};

/** Shows the owner how the timeline and team look. Plainly samples, and removed by "Remove demo data". */
const ABOUT_SAMPLES: Pick<AboutContent, 'timeline' | 'team'> = {
  timeline: [
    { year: 'Year 1', title: 'Sample: the shop opens', text: 'Replace this with your own first milestone.' },
    { year: 'Year 2', title: 'Sample: the first lathe', text: 'One or two short lines are enough.' },
    { year: 'Year 3', title: 'Sample: decoration joins', text: 'Add as many milestones as you like.' },
    { year: 'Today', title: 'Sample: online, all over Pakistan', text: 'The last one is usually today.' },
  ].map((entry) => ({ ...entry, sample: true })),
  team: ['Parts counter', 'Lathe and machining', 'Installation'].map((role) => ({
    name: 'Sample name',
    role,
    photoUrl: '',
    sample: true,
  })),
};

const POLICY_DRAFTS: Record<PolicySlug, { title: string; body: string }> = {
  delivery: {
    title: 'Shipping & delivery',
    body: `
We deliver across Pakistan by courier, or you collect from the shop.
## Delivery cost
Your city and the weight of the order set the cost. Checkout shows it before you confirm. Nothing is added later.
## Delivery time
- Checkout shows the expected number of working days for your city.
- Orders paid by JazzCash, EasyPaisa or bank transfer are packed after we have checked the payment.
- Sundays, public holidays and courier delays can add time.
## Following your order
Use [Track your order](/track) with your order number and mobile number. When the parcel leaves us, we add the courier and the tracking number.
## When the parcel arrives
- Check the packing before you accept it.
- If the box is crushed or open, take photos before you unpack it.
- If something is missing or broken, message us on WhatsApp within 48 hours with the photos and your order number.
## If nobody is home
The courier normally calls before delivery and tries again. If the parcel comes back to us, we contact you. A second delivery may cost another courier fee.
## Collecting from the shop
Choose store pickup at checkout. We message you when the order is ready. Bring your order number.
## Large and fragile items
Body kits, bumpers, glass and batteries may need special packing or a cargo service. If that changes the cost, we call you before sending anything.
`,
  },
  returns: {
    title: 'Returns & refunds',
    body: `
Wrong part or changed your mind? Tell us within 7 days of delivery.
## What you can return
- The item is unused and has not been fitted.
- It is in its original packing, with all parts, labels and accessories.
- You have the order number or the bill.
## What we cannot take back
- Parts that have been fitted, used or changed.
- Oils, fluids and sprays that have been opened.
- Electrical and electronic parts that have been connected, unless they are faulty.
- Parts machined or made to order for you.
- Wraps, film and stickers that have been cut or applied.
## Wrong, damaged or faulty item
If we sent the wrong item, or it arrived damaged or faulty, we replace it or refund it and pay the courier cost both ways. Message us within 48 hours of delivery with photos.
## How to return something
1. Message us on WhatsApp with your order number, the item and the reason.
2. Wait for our confirmation before you send anything.
3. Pack it well and send it by courier, or bring it to the shop.
4. We check it when it arrives and tell you the result.
If you changed your mind, you pay the return courier.
## Refunds
Once we have checked the item, we refund within 7 working days by JazzCash, EasyPaisa or bank transfer. We do not refund the original delivery cost unless the mistake was ours.
## Exchanges
Want a different part? Return the first one and we settle the difference in price.
## Avoid a return
Choose your car, or send a photo of the old part, before you order. One minute now saves a week later.
`,
  },
  warranty: {
    title: 'Warranty',
    body: `
Warranty depends on the product. Its page or your bill says if it has one.
## What is covered
Faults in material or manufacture that show up in normal use, during the warranty period of that product.
## What is not covered
- Wear items used up in normal driving, such as brake pads, filters, bulbs and wiper blades, unless they are faulty when new.
- Damage from an accident, water, wrong voltage or wrong fitting.
- Parts that have been opened, repaired or changed by someone else.
- Parts used on a car they are not made for.
## Work done at our workshop
If something we fitted comes loose or does not work as it should, bring the car back and we look at it. The time covered for each job is written on your bill.
## Making a claim
1. Keep your bill or order number.
2. Message us with a photo or short video of the problem.
3. Bring or send us the part so we can check it.
If the manufacturer has to inspect the part, we send it and keep you informed. That can take a few weeks.
## If the claim is accepted
We repair or replace the part. If neither is possible, we refund what you paid for it.
`,
  },
  privacy: {
    title: 'Privacy',
    body: `
We collect what we need and nothing more. We do not sell your details.
## What we collect
- **Orders:** your name, mobile number, delivery address, email if you give it, and what you bought.
- **Payments:** the screenshot or receipt you upload, so we can check a transfer. We never ask for card details, PINs or passwords.
- **Bookings, quotes and messages:** what you write, your car's details and any photos you attach.
- **Your account:** your saved addresses, cars and wishlist, if you create one.
## How we use it
- To deliver orders, do the work you booked, and answer you.
- To contact you about your order or booking by phone, WhatsApp or email.
- To send offers by email, only if you signed up for them.
## Who sees it
- Our staff, as far as their job needs it.
- The courier, who gets your name, address and mobile number.
- The companies that host our website, pictures and emails.
- The authorities, if the law requires it.
## Cookies
We use small files in your browser to keep you signed in and to remember your cart and your car. If we use visitor statistics or advertising tools, they set cookies of their own. You can clear cookies in your browser at any time.
## How long we keep it
We keep order and payment records as long as tax and accounting rules require. Other details are deleted when they are no longer needed.
## Your choices
Ask us to show, correct or delete your details through the [contact page](/contact). We may need to keep order records that the law requires.
`,
  },
  terms: {
    title: 'Terms',
    body: `
These terms apply when you use this website, buy from us or book our workshop.
## Orders
Your order is a request to buy. It is accepted when we confirm it. If an item turns out to be out of stock, or the price was an obvious mistake, we contact you and you can cancel without cost.
## Prices
Prices are in Pakistani rupees. Delivery and any cash on delivery fee are shown at checkout before you confirm.
## Payment
- Cash on Delivery, up to the limit shown at checkout.
- JazzCash, EasyPaisa or bank transfer, to the accounts shown on this website only. Upload your screenshot or receipt so we can check it.
Never send money to an account someone gives you by message. If you are not sure, call us first.
## Fitment
We list the cars each part fits with care. Models vary, so compare the part number or ask us before you order. A part marked "Check fitment" needs that check.
## Workshop bookings
Come at the time you booked. If you cannot, move or cancel the booking online or call us. Prices for turning and installation work are confirmed after we have seen the car or the part.
## Fitting parts yourself
Car parts must be fitted by someone with the right skills and tools. We are not responsible for damage caused by wrong fitting done elsewhere.
## Changes to your car
Some lights, tints, exhausts and body changes are restricted by traffic law. Keeping your car legal on the road is your responsibility. Ask us if you are unsure.
## Website content
Photos may differ slightly from the product in colour or packing. Brand names belong to their owners. Please do not copy our photos or text without asking.
## Law
These terms follow the laws of Pakistan.
`,
  },
};

const FAQS: Record<string, [string, string][]> = {
  orders: [
    [
      'Do I need an account to order?',
      'No. Check out as a guest with your name, mobile number and address. An account saves your addresses, cars and past orders for next time.',
    ],
    [
      'How do I know my order went through?',
      'You get an order number straight away. Enter it with your mobile number on the Track your order page.',
    ],
    [
      'Can I change or cancel an order?',
      'Yes, until it is packed. Call or WhatsApp us with the order number.',
    ],
    [
      'I cannot find the part I need.',
      'Send a photo of the old part, or its number, on WhatsApp. The shop often has more than the website shows.',
    ],
  ],
  delivery: [
    ['Do you deliver to my city?', 'Yes. We send parcels by courier to every part of Pakistan.'],
    [
      'What does delivery cost?',
      'Your city and the weight decide. Checkout shows the cost and the days before you confirm.',
    ],
    ['Can I collect my order?', 'Yes. Choose store pickup at checkout and we message you when it is ready.'],
    [
      'How do I follow my parcel?',
      'Open Track your order and enter your order number and mobile number. The courier and tracking number appear once the parcel has left.',
    ],
  ],
  payments: [
    [
      'How can I pay?',
      'Cash on Delivery, JazzCash, EasyPaisa or bank transfer. Checkout shows which ones are open for your order.',
    ],
    [
      'How does paying by JazzCash, EasyPaisa or bank work?',
      'Place the order, send the amount to the account shown, then upload your screenshot or receipt. We check it and confirm the order.',
    ],
    [
      'Is there a limit on Cash on Delivery?',
      'Yes. Above the limit, you pay by transfer. Checkout tells you if your order is over it.',
    ],
    [
      'Someone messaged me a different account number. Is it yours?',
      'Do not pay. Use only the accounts shown on this website, and call us.',
    ],
  ],
  returns: [
    [
      'What if the part does not fit?',
      'Do not force it. Return it unused, in its original packing. The returns policy has the time limit and the steps.',
    ],
    [
      'My item arrived broken.',
      'Send us photos of the parcel and the item, with your order number. If it was damaged on the way, we put it right.',
    ],
    [
      'What can I not return?',
      'Parts that have been fitted, opened oils and fluids, and parts machined to order. The returns policy has the full list.',
    ],
  ],
  fitment: [
    [
      'How do I know a part fits my car?',
      'Choose your make, model and year at the top of the site. Products then say whether they fit.',
    ],
    [
      'What does "Check fitment" mean?',
      'The part depends on something the site cannot see, such as engine size, oil grade or battery size. Ask us before you order.',
    ],
    [
      'Can I order by part number?',
      'Yes. Type the number into the search box. It is usually stamped on the old part or printed on its box.',
    ],
    [
      'My car is an imported model. Can you help?',
      'Yes. Send the chassis number and a photo of the part on WhatsApp.',
    ],
  ],
  services: [
    [
      'Which jobs does the workshop do?',
      'Oil changes, turning and machining, and decoration installation: lights, seat covers, wraps, body kits and multimedia.',
    ],
    [
      'Do I have to book?',
      'Book oil changes and installation for a fixed time. For turning work, send a photo and we reply with a price.',
    ],
    [
      'Can you fit something I buy here?',
      'Yes. Products we fit show an installation option. Order it, then book a time at the workshop.',
    ],
    [
      'Can I move or cancel a booking?',
      'Yes, online with the link in your confirmation, until the cut-off time shown there. After that, please call us.',
    ],
  ],
};

type Post = {
  title: string;
  category: string;
  /** The picture in public/placeholders/journal. */
  cover: string;
  excerpt: string;
  body: string;
  /** Demo products shown in the article, when the demo catalogue is seeded. */
  products: string[];
};

const POSTS: Post[] = [
  {
    title: 'Which engine oil does your car need?',
    category: 'oil-and-engine',
    cover: 'oil',
    excerpt: 'What the numbers on the bottle mean, and which ones are yours.',
    products: ['Fully Synthetic Engine Oil 5W-30, 4 L', 'Oil Filter for Toyota 1.3 to 1.8'],
    body: `
The right oil is not the most expensive one. It is the grade your engine was built for.
## Start with the manual
Your owner's manual lists one or two grades, such as 5W-30 or 0W-20. That is your answer. The oil cap often shows it too. No manual? Use our [oil change page](/services/oil-change) or ask us with your make, model and year.
## What the numbers mean
Take 5W-30. The first number, with the W, describes how the oil flows when cold. Lower flows sooner after a cold start. The second number describes how thick it stays when hot.
Thicker is not stronger. Modern engines have narrow oil passages, and oil that is too thick reaches them late.
## Mineral, semi-synthetic or fully synthetic
- **Mineral:** the basic choice, common in older engines. Change it more often.
- **Semi-synthetic:** a step up for everyday driving.
- **Fully synthetic:** holds up best to heat and long traffic jams. Many newer engines require it.
## When to change it
Follow the interval in your manual. Short trips, dust and heavy traffic all count as hard use, so change it sooner if that is your week.
Change the filter every time. New oil through an old filter is money wasted.
## Check it once a month
1. Park on level ground and wait ten minutes after switching off.
2. Pull the dipstick, wipe it, push it back in and pull it again.
3. The level should sit between the two marks.
Dropping quickly? Find out why before you top up again.
`,
  },
  {
    title: 'Five signs your brakes need attention',
    category: 'brakes-and-suspension',
    cover: 'brakes',
    excerpt: 'Brakes warn you before they fail. Listen for these.',
    products: ['Front Ceramic Brake Pads', 'DOT 4 Brake Fluid, 500 ml'],
    body: `
Brakes rarely fail without warning. Know the signs and you replace pads. Miss them and you replace discs as well.
## 1. A squeal that will not go away
A short squeak on a wet morning is normal. A squeal every time you brake usually means the pads are close to the end.
## 2. Grinding
Metal on metal. The pad is gone and the backing plate is cutting into the disc. Stop driving and get it checked.
## 3. A pedal that shakes
Vibration through the pedal often means an uneven disc. It can often be skimmed true again on a lathe, as long as it stays above its minimum thickness. That is one of our [turning jobs](/services/turning).
## 4. A soft or sinking pedal
This points to air, a leak or old fluid. Do not wait on this one. Check the fluid level and have the system inspected before the next drive.
## 5. Pulling to one side
One wheel is braking harder than the other. A sticking caliper is a common cause, and so are uneven tyres.
## Do it properly
- Replace pads in pairs, both wheels on the same axle.
- Brake gently for the first few hundred kilometres so new pads bed in.
- Change the brake fluid as often as your manual says. It takes in water over time.
Not sure? Have the car looked at. Brakes are not the place to guess.
`,
  },
  {
    title: 'LED headlights: what to check before you buy',
    category: 'styling',
    cover: 'headlights',
    excerpt: 'Brighter is not better. Fitting, beam and wiring come first.',
    products: ['H4 LED Headlight Bulb Pair, 6000K'],
    body: `
A good LED upgrade makes the car look newer and the road easier to read. A bad one blinds everyone else.
## Know your fitting
H4, H7, H11 and the rest are not interchangeable. The code is in your manual and on the old bulb. Some cars use one type for low beam and another for high.
## Look at the beam, not the box
Park facing a wall at night. The low beam should have a clear upper edge, with little light above it. If it scatters everywhere, the bulb does not suit your headlamp.
## Choose a sensible colour
Around 5000 to 6000K looks clean and white. Much bluer than that looks dramatic and often shows less of the road, above all in rain and fog.
## Give it air
LED bulbs run a fan or heat sink behind the lamp. Check there is room, and that the dust cover still closes. An open cover lets in water.
## Wire it safely
Some cars show a bulb warning or flicker with LED. The right adapter solves it. Cutting into the factory wiring does not.
## Stay legal
Extra-bright or coloured lights can get you stopped. Keep the beam aimed low, and ask us if you are unsure.
Want it done in one visit? [Book an installation](/services/decoration) and we fit and aim them for you.
`,
  },
  {
    title: 'Keep your car cool through a Pakistani summer',
    category: 'car-care',
    cover: 'cooling',
    excerpt: 'Heat finds every weak point. Ten minutes now can save the engine.',
    products: ['Long-Life Coolant, 4 L', 'Maintenance-Free Battery 45 Ah'],
    body: `
Long traffic, full AC, a hot road. Summer is the hardest test your car takes. Check these before it starts.
## Coolant
Look at the level in the overflow bottle with the engine cold. It should sit between the two marks. Use proper coolant mixed as the label says. Plain tap water leaves scale and rust behind.
**Never open the radiator cap on a hot engine.** The liquid inside is under pressure and burns badly.
## Hoses and fan
Squeeze the hoses while the engine is cold. Cracked, swollen or sticky rubber needs replacing. Then let the engine warm up and make sure the radiator fan starts.
## Battery
Heat shortens a battery's life more than cold does. Slow cranking or dim lights are your warning. Clean white powder off the terminals and check they are tight.
## Tyres
Set the pressure in the morning, before you drive, to the figure on the sticker in the door frame. Do not let air out of hot tyres to "make room".
## Cabin
A clogged AC filter makes the whole system work harder. It is usually a cheap part and quick to change.
## If the needle climbs
1. Switch off the AC and turn the heater on full.
2. Pull over somewhere safe and stop the engine.
3. Wait until it is cold before you touch the cap.
4. Call for help. Driving on can ruin the engine.
`,
  },
  {
    title: 'How to order the right part the first time',
    category: 'buying-guides',
    cover: 'ordering',
    excerpt: 'Three details, one photo, no returns.',
    products: [],
    body: `
Most returns start with a part that looked right. Be sure instead.
## Know your exact car
Make, model and year are the start. The variant and engine size often matter too. Two cars from the same year can use different brake pads.
Choose your car at the top of the site and we mark what fits.
## Find the part number
Look for a number stamped, moulded or printed on the old part or its box. Type it into the search. It is the surest match there is.
## Compare before you order
- Count the bolt holes and the pins in the plug.
- Measure the length and width.
- Check left or right, front or rear.
## Send us a photo
Put the old part next to a ruler or a coin, take a clear picture, and send it on WhatsApp with your car's details. We tell you if we have it.
## Keep the old part
Do not throw it away until the new one is fitted. If the part is no longer sold, the old one is the pattern we need to [make a new one](/services/turning).
`,
  },
];

export async function seedContent(db: PrismaClient, { demo }: { demo: boolean }) {
  const block = (key: string, type: string, data: object, title?: string) =>
    db.contentBlock.upsert({
      where: { key },
      create: { key, type, title, data: JSON.parse(JSON.stringify(data)), isPublished: true },
      update: {},
    });

  await block('home', 'home', HOME_DEFAULTS);
  await block('about', 'about', demo ? { ...ABOUT, ...ABOUT_SAMPLES } : ABOUT);
  await block('pages', 'pages', PAGES_DEFAULTS);
  for (const [slug, policy] of Object.entries(POLICY_DRAFTS))
    await block(`policy:${slug}`, 'policy', { body: article(policy.body), needsReview: true }, policy.title);

  for (const [topic, items] of Object.entries(FAQS)) {
    if (await db.faq.count({ where: { topic } })) continue;
    await db.faq.createMany({
      data: items.map(([question, answer], sortOrder) => ({ topic, question, answer, sortOrder })),
    });
  }

  // Added once, on an empty blog, so a post the owner deletes does not come back.
  if (!(await db.blogPost.count())) {
    const now = Date.now();
    for (const [index, post] of POSTS.entries()) {
      const products = demo
        ? await db.product.findMany({
            where: { slug: { in: post.products.map(slugify) } },
            select: { id: true, slug: true },
          })
        : [];
      const order = post.products.map(slugify);
      products.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
      await db.blogPost.create({
        data: {
          title: post.title,
          slug: slugify(post.title),
          category: post.category,
          coverUrl: `/placeholders/journal/${post.cover}.webp`,
          excerpt: post.excerpt,
          body: JSON.parse(JSON.stringify(article(post.body))),
          status: 'PUBLISHED',
          publishedAt: new Date(now - index * 60_000),
          products: { create: products.map(({ id }, sortOrder) => ({ productId: id, sortOrder })) },
        },
      });
    }
  }

  if (demo) await seedSampleGallery(db);
}

/** Studio pictures for the gallery, until the shop has its own photos. */
export async function seedSampleGallery(db: PrismaClient) {
  if (await db.galleryItem.count()) return;
  await db.galleryItem.createMany({
    data: [
      { area: 'shop', name: 'shop-front', caption: 'Plugs, discs, filters and oil' },
      { area: 'workshop', name: 'ramp', caption: 'Alloy rims, ready to fit' },
      { area: 'workshop', name: 'lathe', caption: 'A shaft on the lathe' },
      { area: 'shop', name: 'shelves', caption: 'Oils and filters on the shelf' },
      { area: 'workshop', name: 'wiring', caption: 'Ambient lights, tested before fitting' },
      { area: 'workshop', name: 'tools', caption: 'Spanners, by size' },
    ].map(({ name, ...item }, sortOrder) => ({
      ...item,
      imageUrl: `/placeholders/gallery/${name}.webp`,
      sortOrder,
      isDemo: true,
    })),
  });
}
