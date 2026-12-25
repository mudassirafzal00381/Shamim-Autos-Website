/**
 * Starting text for category pages. The seed copies it into the database once;
 * after that the owner edits it in the admin and the seed leaves it alone.
 * Keyed by category path below /shop.
 */
export const CATEGORY_CONTENT: Record<string, { description: string; seoText: string }> = {
  'spare-parts': {
    description: 'Engine, brake, suspension and electrical parts for the cars Pakistan drives.',
    seoText:
      'Shamim Autos stocks spare parts for Suzuki, Toyota, Honda, Daihatsu, KIA, Hyundai, Changan, MG, Haval and more. Add your car once and see only what fits. Every part lists its part number, so you can match it to your old one before you order. We deliver across Pakistan by courier, with Cash on Delivery, or you collect from the shop. Not sure which part you need? Send a photo of the old one on WhatsApp.',
  },
  decoration: {
    description: 'Lighting, interiors, exteriors, multimedia and car care.',
    seoText:
      'Car decoration from Shamim Autos: LED headlights and fog lamps, seat covers and floor mats, spoilers and chrome trims, Android panels, dashcams, rims and car care. Many items are made for one model, so add your car first. Perfumes and polish fit every car. Our workshop installs what we sell: buy the part and book the fitting together.',
  },
  'spare-parts/engine-parts': {
    description: 'Spark plugs, belts and mountings for an engine that pulls clean.',
    seoText:
      'A wrong fit costs the most in the engine. Match the number on your old part, or add your car and look for the "Fits your car" badge. Service intervals for belts and plugs are in the specifications. Cannot identify a part? Send a photo on WhatsApp.',
  },
  'spare-parts/oils-and-lubricants': {
    description: 'Engine oil, transmission fluid, brake fluid and lubricants. The right grade for your car.',
    seoText:
      'Your oil grade is in the owner’s manual, and often on the oil filler cap. Match the viscosity (for example 5W-30) and the type, mineral or synthetic. CVT and automatic gearboxes need their own fluids, never engine oil. Buy the oil here, or book an oil change at our workshop.',
  },
  'spare-parts/filters': {
    description: 'Oil, air, cabin and fuel filters, matched to your car.',
    seoText:
      'Small parts, easy to forget. Change the oil filter with every oil change, the air filter roughly every 10,000 to 20,000 km and the cabin filter once a year, sooner in dusty cities. Each filter lists the cars it fits.',
  },
  'spare-parts/brake-system': {
    description: 'Brake pads, shoes, discs and fluid for your exact car.',
    seoText:
      'Brake parts are made for one car and one position, so check front or rear and the year. Replace pads in pairs, and check the discs while you are there. Unsure? Our workshop can inspect your brakes.',
  },
  'spare-parts/suspension-and-steering': {
    description: 'Shock absorbers, arms, links and tie rod ends. A smooth ride, a straight line.',
    seoText:
      'Knocking over bumps, a bouncy ride, uneven tyre wear: all signs of worn suspension. Replace shock absorbers in pairs. Most suspension parts are made for one side, so check left or right before you order.',
  },
  'spare-parts/electrical-and-sensors': {
    description: 'Batteries, ignition coils and sensors, matched to your engine.',
    seoText:
      'Sensors and coils are matched to the engine: add your car or check the part number. For a battery, match the size, the capacity in Ah and the terminal layout of your current one.',
  },
  'spare-parts/cooling-system': {
    description: 'Radiators, water pumps and coolant, ready for a Pakistani summer.',
    seoText:
      'Overheating in traffic often means low coolant, a weak water pump or a blocked radiator. Use coolant, never plain water: water rusts the system from inside.',
  },
  'spare-parts/clutch-and-transmission': {
    description: 'Clutch kits, CV boots and transmission parts for clean gear changes.',
    seoText:
      'A slipping clutch, or clicking when you turn, means wear. Clutch kits come as a set, disc, pressure plate and bearing, matched to the car. Replace a torn CV boot quickly, before dirt reaches the joint.',
  },
  'spare-parts/fuel-and-exhaust': {
    description: 'Fuel pumps, injector cleaners and exhaust parts.',
    seoText:
      'Fuel pumps are matched to the car. Cleaners and exhaust tips fit most cars; for a tip, check the pipe diameter first.',
  },
  'spare-parts/body-parts-and-mirrors': {
    description: 'Bumpers, mirrors and wipers, shaped for your model.',
    seoText:
      'Body parts are made for one model and year, and mirrors for one side. Unpainted parts need painting in your car’s colour.',
  },
  'spare-parts/turned-and-machined-parts': {
    description: 'Made and machined on our own lathe.',
    seoText:
      'Spacers, bushes, custom fittings: our lathe makes and repairs what is hard to find. Send a photo of the old part on WhatsApp for a quote.',
  },
  'decoration/lighting': {
    description: 'LED headlights, fog lamps, DRLs and ambient lights, fitted at our workshop.',
    seoText:
      'LED bulbs come in sockets such as H4 and H11. Yours is on the current bulb and in the owner’s manual. Around 6000K gives a clean white light. Our workshop installs it.',
  },
  'decoration/interior-styling': {
    description:
      'Seat covers, steering covers, floor mats, dashboard kits and perfumes. A cabin worth sitting in.',
    seoText:
      'Seat covers and floor mats are cut for one model, so add your car first. Steering covers are sized by wheel diameter. Perfumes fit every car.',
  },
  'decoration/exterior-styling': {
    description: 'Body kits, spoilers, chrome trims, door visors, wraps and stickers.',
    seoText:
      'Exterior parts are shaped for one model, so check the fit before you order. Vinyl wrap is sold by the metre. Our workshop fits spoilers, visors and wraps.',
  },
  'decoration/multimedia-and-electronics': {
    description: 'Android panels, cameras, dashcams and speakers, cleanly wired in.',
    seoText:
      'An Android panel needs a frame that matches your dashboard; each one lists the cars it fits. Cameras and dashcams fit most cars. Our workshop installs them, wiring included.',
  },
  'decoration/wheels-and-rims': {
    description: 'Alloy rims, by size and bolt pattern.',
    seoText:
      'Diameter is not enough. Rims must match your car’s bolt pattern, centre bore and offset. Each rim lists the cars it fits. Yours not listed? Ask on WhatsApp.',
  },
  'decoration/car-care': {
    description: 'Polish, cleaners and covers. Keep the showroom shine.',
    seoText:
      'Car care fits every car. Wax protects paint from sun and dust. Work in the shade, with a clean microfibre cloth.',
  },
};

/** Fallback for sub-categories without their own text. */
export const fallbackDescription = (name: string) =>
  `${name} from Shamim Autos. Add your car and see what fits.`;
