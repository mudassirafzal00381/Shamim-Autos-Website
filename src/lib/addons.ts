type Named = { name: string };

/** True when the package already covers the extra: "New oil filter" or "Oil filter" in its list covers "Oil filter". */
export const isIncluded = (includes: string[], addon: string) => {
  const name = addon.trim().toLowerCase();
  return includes.some((line) => [name, `new ${name}`].includes(line.trim().toLowerCase()));
};

/** Splits the extras into those the package already covers and those still worth offering. */
export const splitAddons = <T extends Named>(addons: T[], includes: string[]) => ({
  included: addons.filter((addon) => isIncluded(includes, addon.name)),
  offered: addons.filter((addon) => !isIncluded(includes, addon.name)),
});
