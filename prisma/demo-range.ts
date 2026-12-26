import { VEHICLES } from '../src/config/vehicles';
import type { DemoProduct } from './demo-products';

/**
 * The wide sample range: at least five products in every category for every car and year. Added on top of
 * DEMO_PRODUCTS with SEED_DEMO="showroom". Names, prices and stock are invented; the only brands are our own
 * demo ones. Like all samples they carry isDemo, so "Remove demo data" deletes them.
 */
export type RangeProduct = DemoProduct & {
  /** The studio picture, without the "-1.webp". */
  picture: string;
  /** Goes in every car, but only in the right size or grade: shown as "Check fitment". */
  checkFirst?: boolean;
};

/** Cars that share a line of parts, and how their prices compare. */
const GROUPS = [
  { name: 'Suzuki', makes: ['Suzuki'], factor: 0.8 },
  { name: 'Toyota and Daihatsu', makes: ['Toyota', 'Daihatsu'], factor: 1 },
  { name: 'Honda, Nissan and Mitsubishi', makes: ['Honda', 'Nissan', 'Mitsubishi'], factor: 1.1 },
  { name: 'KIA and Hyundai', makes: ['KIA', 'Hyundai'], factor: 1.35 },
  { name: 'Changan, MG, Haval and Proton', makes: ['Changan', 'MG', 'Haval', 'Proton'], factor: 1.3 },
].map((group) => ({
  ...group,
  fits: VEHICLES.filter(({ name }) => group.makes.includes(name)).flatMap(({ name, models }) =>
    models.map((model) => `${name} ${model.name} ${model.from}-${model.to ?? ''}`),
  ),
}));

type Line = [name: string, picture: string, price: number, specs: Record<string, string>];
type Shelf = {
  /** Made for particular cars: one product for each group above. */
  cars?: Line[];
  /** Fits every car. */
  any?: Line[];
  /** Fits every car in the right size or grade. */
  check?: Line[];
};

const SHELVES: Record<string, Shelf> = {
  'spare-parts/engine-parts': {
    cars: [
      ['Piston Set with Rings', 'piston', 18500, { Pieces: '4', Includes: 'Rings, pins and clips' }],
      ['Crankshaft Pulley', 'pulley', 6800, { Material: 'Steel', Grooves: '6' }],
      ['Engine Mounting Set', 'engine-mount', 9200, { Pieces: '3', Material: 'Rubber and steel' }],
      ['Drive Belt and Tensioner Kit', 'timing-kit', 12400, { Contents: 'Belt, tensioner, idler' }],
    ],
    check: [['Copper Core Spark Plug Set', 'spark-plug', 1900, { Pieces: '4', Thread: '14 mm' }]],
  },
  'spare-parts/oils-and-lubricants': {
    check: [
      ['Semi-Synthetic Engine Oil 10W-40, 4 L', 'oil-10w40', 7200, { Viscosity: '10W-40', Volume: '4 L' }],
      ['Gear Oil 80W-90, 1 L', 'gear-oil', 1850, { Grade: '80W-90', Volume: '1 L' }],
      ['Power Steering Fluid, 500 ml', 'steering-fluid', 1250, { Type: 'Power steering', Volume: '500 ml' }],
    ],
  },
  'spare-parts/filters': {
    cars: [
      ['Spin-On Oil Filter', 'oil-filter', 1100, { Type: 'Spin-on', 'Change every': '5,000 km' }],
      ['Panel Air Filter', 'air-filter', 1900, { Type: 'Dry panel', 'Change every': '15,000 km' }],
      ['AC Cabin Filter', 'cabin-filter', 2100, { Layer: 'Activated carbon', 'Change every': '10,000 km' }],
      ['In-Line Fuel Filter', 'fuel-filter', 2400, { Type: 'In-line', Body: 'Metal' }],
    ],
    check: [['Cone Air Filter, 76 mm', 'cone-filter', 4800, { Inlet: '76 mm', Type: 'Washable' }]],
  },
  'spare-parts/brake-system': {
    cars: [
      ['Front Brake Pad Set', 'brake-pads', 5200, { Axle: 'Front', Material: 'Semi-metallic' }],
      ['Vented Brake Disc Pair', 'brake-disc', 21500, { Axle: 'Front', Type: 'Vented', Pieces: '2' }],
      ['Rear Brake Drum Pair', 'brake-drum', 13800, { Axle: 'Rear', Pieces: '2' }],
      ['Front Brake Caliper Pair', 'calipers', 28500, { Axle: 'Front', Pieces: '2' }],
    ],
    any: [['Brake Parts Cleaner, 500 ml', 'brake-cleaner', 1350, { Volume: '500 ml', Type: 'Spray' }]],
  },
  'spare-parts/suspension-and-steering': {
    cars: [
      ['Gas Shock Absorber Pair', 'shock-absorber', 26500, { Axle: 'Front', Type: 'Gas', Pieces: '2' }],
      ['Coil Spring Pair', 'coil-springs', 14200, { Axle: 'Front', Pieces: '2' }],
      ['Ball Joint Pair', 'ball-joints', 4600, { Axle: 'Front', Pieces: '2' }],
      ['Lower Control Arm', 'lower-arm', 8900, { Side: 'Left or right', Includes: 'Ball joint and bushes' }],
      ['Stabiliser Link Set', 'steering-links', 3900, { Axle: 'Front', Pieces: '2' }],
    ],
  },
  'spare-parts/electrical-and-sensors': {
    cars: [
      ['Alternator 12 V', 'alternator', 32500, { Voltage: '12 V', Output: '80 A' }],
      ['Ignition Coil Set', 'ignition-coil', 15800, { Type: 'Coil on plug' }],
      ['Oxygen Sensor', 'sensor', 11900, { Wires: '4' }],
    ],
    any: [
      ['Relay and Blade Fuse Kit', 'fuses', 1450, { Voltage: '12 V', Contents: 'Relay and fuses' }],
      ['Twin Horn Set, 12 V', 'horns', 3600, { Voltage: '12 V', Pieces: '2' }],
    ],
    check: [['Maintenance-Free Battery 60 Ah', 'battery', 22500, { Capacity: '60 Ah', Voltage: '12 V' }]],
  },
  'spare-parts/cooling-system': {
    cars: [
      ['Radiator, Aluminium Core', 'radiator', 22800, { Core: 'Aluminium' }],
      ['Radiator Fan with Shroud', 'radiator-fan', 11500, { Voltage: '12 V', Blades: '7' }],
      ['Radiator Hose Set', 'hoses', 3800, { Pieces: '2', Includes: 'Clamps' }],
      ['Water Pump with Gasket', 'water-pump', 8700, { Includes: 'Gasket' }],
    ],
    check: [['Thermostat, 82 °C', 'thermostat', 2200, { Opens: '82 °C', Includes: 'Rubber seal' }]],
  },
  'spare-parts/clutch-and-transmission': {
    cars: [
      ['Clutch Plate and Cover Kit', 'clutch', 24500, { Contents: 'Plate, cover, bearing' }],
      ['Clutch Release Bearing', 'release-bearing', 3400, { Type: 'Sealed' }],
      ['Flywheel', 'flywheel', 19800, { Material: 'Steel' }],
      ['Drive Shaft Assembly', 'axle', 27500, { Position: 'Front', Includes: 'Both joints' }],
      ['CV Boot Kit', 'cv-boot', 1950, { Includes: 'Grease and clamps' }],
    ],
  },
  'spare-parts/fuel-and-exhaust': {
    cars: [
      ['Fuel Injector Set (4 pcs)', 'injectors', 21500, { Pieces: '4', Includes: 'Seals' }],
      ['Rear Muffler, Twin Outlet', 'muffler', 17800, { Material: 'Stainless steel', Outlets: '2' }],
      ['Electric Fuel Pump', 'fuel-pump', 10900, { Type: 'Electric, in-tank' }],
    ],
  },
  'spare-parts/body-parts-and-mirrors': {
    cars: [
      ['Headlamp Assembly', 'headlamp', 34500, { Side: 'Left or right', Type: 'Projector' }],
      ['Front Grille, Black', 'grille', 12500, { Finish: 'Gloss black' }],
      ['Outer Door Handle Pair', 'door-handles', 4200, { Pieces: '2' }],
      ['Side Mirror Assembly', 'mirror', 15800, { Side: 'Left or right', Adjustment: 'Electric' }],
    ],
    check: [['Wiper Blade Pair, 22 in', 'wipers', 2600, { Length: '22 in', Pieces: '2' }]],
  },
  'spare-parts/turned-and-machined-parts': {
    check: [
      ['Turned Brass Bush Pair', 'bush', 2400, { Material: 'Brass', Made: 'Turned to order' }],
      ['Wheel Nut Set (20 pcs)', 'lug-nuts', 3200, { Pieces: '20', Thread: 'M12 x 1.5' }],
      ['Extended Wheel Stud Set', 'studs', 2800, { Pieces: '10', Thread: 'M12 x 1.5' }],
      ['Machined V-Belt Pulley', 'pulley', 5400, { Material: 'Steel', Made: 'Turned to order' }],
      ['Hub Ring and Spacer Set', 'spacer', 6900, { Material: 'Aluminium', Thickness: '10 mm' }],
    ],
  },

  'decoration/lighting/led-headlights': {
    cars: [['LED Projector Headlamp Unit', 'headlamp', 46500, { Type: 'LED projector', Pieces: '2' }]],
    check: [
      ['H7 LED Headlight Bulb Pair, 6000K', 'led-bulbs', 11800, { Socket: 'H7', Colour: '6000K white' }],
      ['Bi-LED Projector Lens Pair', 'projector', 26500, { Size: '3 in', Pieces: '2' }],
      ['Super White Halogen Bulb Pair', 'halogen', 2400, { Socket: 'H4', Power: '60/55 W' }],
      ['9005 LED High Beam Bulb Pair', 'led-bulbs', 10900, { Socket: '9005', Colour: '6000K white' }],
    ],
  },
  'decoration/lighting/fog-lamps': {
    cars: [['LED Fog Lamp Kit', 'fog-lamps', 10800, { Includes: 'Lamps, bezels, wiring, switch' }]],
    any: [
      ['LED Light Bar, Single Row', 'light-bar', 6800, { Lamps: '8', Voltage: '12 V' }],
      ['LED Light Bar, Double Row', 'light-bar-double', 9800, { Lamps: '12', Voltage: '12 V' }],
      ['Square LED Spot Lamp Pair', 'pods', 5200, { Pieces: '2', Voltage: '12 V' }],
      ['Round LED Fog Lamp Pair', 'fog-lamps', 5900, { Pieces: '2', Voltage: '12 V' }],
    ],
  },
  'decoration/lighting/ambient-and-interior-lights': {
    any: [
      ['Footwell Light Set (4 pcs)', 'footwell', 2900, { Pieces: '4', Power: '12 V' }],
      ['LED Cabin Light Set', 'dome-light', 1850, { Contents: 'Panel and two bulbs', Colour: 'White' }],
      ['Door Welcome Light Pair', 'door-lamp', 3200, { Pieces: '2', Power: 'Battery' }],
      ['Dashboard Light Line, 3 m', 'drl-flex', 2600, { Length: '3 m', Power: '12 V' }],
    ],
  },
  'decoration/lighting/drls': {
    any: [
      ['Five-Block DRL Pair', 'drl-blocks', 4600, { Pieces: '2', Rating: 'IP67' }],
      ['Flexible DRL Tube Pair, 60 cm', 'drl-flex', 2900, { Length: '60 cm', Pieces: '2' }],
      ['Halo Ring DRL Pair', 'drl-rings', 4200, { Diameter: '90 mm', Pieces: '2' }],
      ['L-Shape DRL Pair', 'drl-corner', 5800, { Pieces: '2', Rating: 'IP67' }],
    ],
  },
  'decoration/interior-styling/seat-covers': {
    cars: [
      ['Leatherette Seat Covers, Green Piping', 'seat-covers', 22500, { Material: 'Leatherette' }],
      ['Leatherette Seat Covers, Silver Piping', 'seat-covers-chrome', 23500, { Material: 'Leatherette' }],
      ['Sport Seat Covers, Front Pair', 'seat-covers-mesh', 13500, { Material: 'Leatherette and mesh' }],
    ],
    any: [
      ['Neck Cushion Pair', 'neck-pillows', 2400, { Pieces: '2', Filling: 'Memory foam' }],
      ['Padded Seat Cushion with Back', 'seat-cushion', 4800, { Pieces: '1', Base: 'Anti-slip' }],
    ],
  },
  'decoration/interior-styling/steering-covers': {
    check: [
      ['Carbon-Look Steering Cover, 38 cm', 'steering-carbon', 2400, { Diameter: '38 cm', Look: 'Carbon' }],
      ['Soft Grip Steering Cover, 38 cm', 'steering-chrome', 1650, { Diameter: '38 cm', Surface: 'Matt' }],
      ['Gloss Black Steering Cover, 38 cm', 'steering-gloss', 2100, { Diameter: '38 cm', Surface: 'Gloss' }],
      ['Neon Green Steering Cover, 38 cm', 'steering-green', 1900, { Diameter: '38 cm', Colour: 'Green' }],
    ],
  },
  'decoration/interior-styling/floor-mats': {
    cars: [
      ['7D Floor Mats', 'floor-mats', 11900, { Pieces: '3', Surface: 'Wipe clean' }],
      ['Deep Rubber Floor Mats', 'rubber-mats', 7800, { Pieces: '4', Material: 'Rubber' }],
      ['Boot Tray', 'boot-tray', 6200, { Material: 'Rubber', Edge: 'Raised' }],
    ],
    any: [
      ['Cut-to-Fit Rubber Mat Set', 'rubber-mats', 3400, { Pieces: '4', Fit: 'Trim to size' }],
      ['Quilted Front Mat Pair', 'floor-mats', 4200, { Pieces: '2', Base: 'Anti-slip' }],
    ],
  },
  'decoration/interior-styling/dashboard-kits': {
    cars: [
      ['Dashboard Trim Kit', 'trim-kit', 7200, { Finish: 'Carbon look' }],
      ['Dashboard Cover Mat', 'dash-mat', 3600, { Material: 'Leatherette', Use: 'Keeps the sun off' }],
    ],
    any: [
      ['Dashboard Phone Holder', 'phone-holder', 1450, { Fixing: 'Suction base', Turns: '360 degrees' }],
      ['Triple Gauge Set', 'gauges', 8900, { Shows: 'Oil, temperature, voltage' }],
      ['Sport Gear Knob', 'gear-knob', 2200, { Material: 'Aluminium', Includes: 'Adapters' }],
    ],
  },
  'decoration/interior-styling/perfumes': {
    any: [
      ['Vent Clip Perfume, Twin Pack', 'vent-clips', 1250, { Pieces: '2', Lasts: 'About 30 days' }],
      ['Gel Perfume Tin', 'fresh-tin', 850, { Weight: '70 g', Lasts: 'About 45 days' }],
      ['Hanging Perfume Card, Twin Pack', 'hanging-card', 450, { Pieces: '2', Scent: 'Fresh' }],
      ['Car Perfume Spray, 200 ml', 'perfume-spray', 1100, { Volume: '200 ml', Scent: 'Fresh' }],
    ],
  },
  'decoration/exterior-styling/body-kits': {
    cars: [
      ['Front Bumper Lip', 'front-lip', 13500, { Material: 'ABS', Finish: 'Gloss black' }],
      ['Side Skirt Pair', 'side-skirts', 16800, { Material: 'ABS', Pieces: '2' }],
      ['Rear Diffuser', 'diffuser', 14500, { Material: 'ABS', Finish: 'Gloss black' }],
    ],
    any: [
      ['Wheel Arch Flare Set', 'arch-flares', 7800, { Pieces: '4', Material: 'Flexible ABS' }],
      ['Rubber Bumper Lip Strip, 2.5 m', 'lip-strip', 2200, { Length: '2.5 m', Fixing: 'Adhesive tape' }],
    ],
  },
  'decoration/exterior-styling/spoilers': {
    cars: [
      ['Boot Lip Spoiler', 'ducktail', 8800, { Material: 'ABS', Finish: 'Gloss black' }],
      ['Roof Spoiler with Brake Light', 'roof-spoiler', 11500, { Material: 'ABS', Light: 'LED' }],
    ],
    check: [
      ['Carbon-Look GT Wing', 'spoiler-carbon', 18500, { Finish: 'Carbon look', Width: '135 cm' }],
      ['Gloss Black Boot Wing', 'spoiler', 14200, { Material: 'ABS', Width: '130 cm' }],
      ['Carbon-Look Stick-On Boot Lip', 'ducktail-carbon', 4600, { Finish: 'Carbon look', Length: '120 cm' }],
    ],
  },
  'decoration/exterior-styling/chrome-trims': {
    cars: [
      ['Chrome Window Strip Set', 'chrome-strips', 4800, { Finish: 'Chrome', Fixing: 'Adhesive tape' }],
      ['Chrome Door Handle Covers', 'handle-covers', 2900, { Finish: 'Chrome', Pieces: '8' }],
      ['Chrome Mirror Cover Pair', 'mirror-caps', 3200, { Finish: 'Chrome', Pieces: '2' }],
      ['Chrome Grille Frame', 'grille-chrome', 6500, { Finish: 'Chrome' }],
    ],
    any: [['Chrome Bumper Guard Set', 'bumper-guards', 1850, { Pieces: '3', Fixing: 'Adhesive tape' }]],
  },
  'decoration/exterior-styling/door-visors': {
    cars: [
      ['Door Visor Set, Green Edge', 'visors', 4400, { Pieces: '4', Fixing: 'Adhesive tape' }],
      ['Door Visor Set, Chrome Edge', 'visors-chrome', 4900, { Pieces: '4', Fixing: 'Adhesive tape' }],
      ['Rear Window Visor', 'roof-spoiler', 5600, { Pieces: '1', Finish: 'Gloss black' }],
    ],
    any: [
      ['Mirror Rain Visor Pair', 'mirror-visors', 650, { Pieces: '2', Fixing: 'Adhesive tape' }],
      ['Cut-to-Fit Slim Visor Pair', 'visors-chrome', 2100, { Pieces: '2', Fit: 'Trim to size' }],
    ],
  },
  'decoration/exterior-styling/wraps-and-vinyl': {
    any: [
      ['Carbon-Look Vinyl Wrap, per metre', 'wrap-carbon', 4200, { Finish: 'Carbon look', Width: '1.52 m' }],
      ['Chrome Vinyl Wrap, per metre', 'wrap-chrome', 6800, { Finish: 'Chrome', Width: '1.52 m' }],
      ['Window Film Roll, 3 m', 'tint-film', 3900, { Length: '3 m', Width: '50 cm' }],
      ['Wrap Fitting Tool Set', 'wrap-tools', 1650, { Contents: 'Squeegee, knife, tape' }],
    ],
  },
  'decoration/exterior-styling/stickers': {
    any: [
      ['Racing Stripe Sticker Set', 'decal-stripes', 1450, { Finish: 'Gloss', Pieces: '2 sheets' }],
      ['Race Number Sticker Pair', 'decal-number', 950, { Finish: 'Gloss', Pieces: '2' }],
      ['Windscreen Banner Sticker', 'decal-banner', 1200, { Length: '130 cm', Finish: 'Gloss' }],
      ['Mountain Line Side Sticker', 'decal-peaks', 1650, { Pieces: '2', Finish: 'Matt' }],
      ['Reflective Safety Sticker Set', 'decal-reflect', 750, { Pieces: '8', Finish: 'Reflective' }],
    ],
  },
  'decoration/multimedia-and-electronics/android-panels': {
    cars: [
      ['9-inch Android Panel with Frame', 'android-panel', 32500, { Screen: '9 in', Memory: '4 GB / 64 GB' }],
      ['Tall 10-inch Android Panel', 'tall-screen', 48500, { Screen: '10.4 in', Memory: '6 GB / 128 GB' }],
    ],
    check: [
      ['7-inch Double DIN Player', 'knob-screen', 18500, { Screen: '7 in', Size: 'Double DIN' }],
      ['Single DIN Bluetooth Stereo', 'stereo', 6800, { Size: 'Single DIN', Inputs: 'USB, Bluetooth' }],
      ['10-inch Android Panel, Universal', 'android-panel', 29500, { Screen: '10 in', Size: 'Double DIN' }],
    ],
  },
  'decoration/multimedia-and-electronics/cameras': {
    any: [
      ['Front and Rear Camera Pair', 'round-camera', 5400, { Pieces: '2', Rating: 'IP67' }],
      ['360-Degree Camera Set', 'round-view', 28500, { Cameras: '4', Includes: 'Control box' }],
      ['Mirror Monitor for Reverse Camera', 'mirror-camera', 8900, { Screen: '9 in' }],
      ['Number Plate Reverse Camera', 'camera', 2900, { View: '150 degrees', Rating: 'IP67' }],
    ],
  },
  'decoration/multimedia-and-electronics/dashcams': {
    any: [
      ['Compact Dashcam, 1080p', 'box-dashcam', 8500, { Video: '1080p', Records: 'Front' }],
      ['Mirror Dashcam, Front and Rear', 'mirror-screen', 16500, { Video: '2K front, 1080p rear' }],
      ['Dual Dashcam, 4K', 'dashcam', 32500, { Video: '4K front, 1080p rear' }],
      ['Dashcam with Parking Mode', 'box-dashcam', 12800, { Video: '2K', Includes: 'Wiring kit' }],
    ],
  },
  'decoration/multimedia-and-electronics/speakers': {
    any: [
      ['6.5-inch Coaxial Speaker Pair', 'speakers', 7800, { Size: '6.5 in', Pieces: '2' }],
      ['12-inch Subwoofer in Box', 'subwoofer', 24500, { Size: '12 in', Type: 'Sealed box' }],
      ['4-Channel Amplifier', 'amplifier', 16800, { Channels: '4', Voltage: '12 V' }],
      ['Tweeter Pair with Crossover', 'tweeters', 4600, { Size: '1 in', Pieces: '2' }],
      ['4-inch Door Speaker Pair', 'speakers', 4900, { Size: '4 in', Pieces: '2' }],
    ],
  },
  'decoration/wheels-and-rims': {
    check: [
      ['17-inch Alloy Rim Set, Gloss Black', 'rims-black', 138000, { Size: '17 in', Pieces: '4' }],
      ['16-inch Alloy Rim Set, Chrome', 'rims-chrome', 118000, { Size: '16 in', Pieces: '4' }],
      ['17-inch Alloy Rim Set, Neon Green', 'rims-green', 145000, { Size: '17 in', Pieces: '4' }],
      ['14-inch Alloy Rim Set, Silver', 'rims-steel', 78000, { Size: '14 in', Pieces: '4' }],
      ['13-inch Alloy Rim Set, Gunmetal', 'alloy-rims', 68000, { Size: '13 in', Pieces: '4' }],
    ],
  },
  'decoration/car-care/polish': {
    any: [
      ['Quick Gloss Spray Wax, 500 ml', 'spray-wax', 1650, { Volume: '500 ml', Type: 'Spray wax' }],
      ['Rubbing Compound, 500 ml', 'compound', 1850, { Volume: '500 ml', Use: 'Light scratches' }],
      ['Polishing Pad Set (3 pcs)', 'polish-pads', 2200, { Pieces: '3', Size: '6 in' }],
      ['Ceramic Coating Kit', 'ceramic-kit', 5800, { Volume: '30 ml', Includes: 'Applicator' }],
    ],
  },
  'decoration/car-care/cleaners': {
    any: [
      ['Car Shampoo, 2 L', 'shampoo', 1450, { Volume: '2 L', Type: 'Foaming' }],
      ['Glass Cleaner, 500 ml', 'glass-cleaner', 850, { Volume: '500 ml', Type: 'Streak-free' }],
      ['Tyre Shine, 500 ml', 'tyre-shine', 950, { Volume: '500 ml', Finish: 'Wet look' }],
      ['Interior Cleaner, 500 ml', 'interior-cleaner', 1100, { Volume: '500 ml', Use: 'Seats and plastic' }],
      ['Microfibre Towel Set', 'towels', 1250, { Pieces: '4', Size: '40 x 40 cm' }],
      ['Bucket and Wash Mitt Set', 'wash-kit', 1950, { Contents: 'Bucket and mitt' }],
    ],
  },
  'decoration/car-care/covers': {
    cars: [['Fitted Car Cover', 'car-cover', 6800, { Material: 'Coated cloth', Includes: 'Storage bag' }]],
    any: [
      ['Folding Windscreen Sunshade', 'sunshade', 1200, { Size: '140 x 70 cm', Folds: 'Flat' }],
      ['Steering and Gear Dust Cover Set', 'cover-bag', 850, { Pieces: '3', Use: 'Workshop and parking' }],
    ],
    check: [
      ['All-Weather Car Cover with Bag', 'cover-bag', 4900, { Sizes: 'Small to SUV', Includes: 'Bag' }],
      ['Spare Wheel Cover', 'wheel-cover', 2400, { Material: 'Leatherette', Sizes: '14 to 17 in' }],
    ],
  },
};

const toFifty = (price: number) => Math.round(price / 50) * 50;

export const DEMO_RANGE: RangeProduct[] = Object.entries(SHELVES)
  .flatMap(([category, { cars = [], any = [], check = [] }]) => {
    const brand = category.startsWith('spare-parts/') ? 'Demo Parts Co' : 'Demo Styling';
    const base = ([name, picture, price, specs]: Line) => ({ name, category, brand, picture, price, specs });
    return [
      ...cars.flatMap((line) =>
        GROUPS.map(({ name, factor, fits }) => {
          const item = base(line);
          return { ...item, name: `${item.name} for ${name}`, price: toFifty(item.price * factor), fits };
        }),
      ),
      ...any.map((line) => ({ ...base(line), fits: [] })),
      ...check.map((line) => ({ ...base(line), fits: [], checkFirst: true })),
    ];
  })
  .map((item, index) => ({
    ...item,
    stock: 3 + ((index * 13) % 38),
    // One in seven is on sale, so the sale badge and filter have something to show.
    was: index % 7 === 3 ? toFifty(item.price * 1.15 + 50) : undefined,
  }));
