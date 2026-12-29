import type { Photo } from "../types/photo";

interface Place {
  name: string;
  country: string;
}

/** Keyed by the photo's file name without its number, e.g. "hopkins03". */
const PLACES: Record<string, Place> = {
  belizezoo: { name: "Belize Zoo", country: "Belize" },
  cayecaulker: { name: "Caye Caulker", country: "Belize" },
  hopkins: { name: "Hopkins", country: "Belize" },
  placencia: { name: "Placencia", country: "Belize" },
  sanignacio: { name: "San Ignacio", country: "Belize" },
};

export const getPhotoPlace = (photo: Photo): Place | undefined =>
  PLACES[photo.id.replace(/\d+$/, "")];

/** The calendar date where the photo was taken, whatever the viewer's time zone. */
export const getPhotoDate = (photo: Photo) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(photo.date || "");
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const format = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

  return {
    long: format({ day: "numeric", month: "long", year: "numeric" }),
    dayAndMonth: `${Number(day)} ${format({ month: "long" }).slice(0, 3)}`,
    year,
  };
};
