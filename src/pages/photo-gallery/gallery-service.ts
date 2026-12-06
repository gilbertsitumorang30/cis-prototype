import type { GalleryCategory, GalleryPhoto } from "./gallery-data.ts";
import { galleryPhotos } from "./gallery-data.ts";

export interface GalleryGroup {
  /** Stable key: one container can appear in more than one job. */
  id: string;
  container: string;
  jobReference: string;
  client: string;
  surveyor: string;
  location: string;
  surveyDate: string;
  photos: GalleryPhoto[];
}

export type GalleryCategoryFilter = "All" | GalleryCategory;

export interface GalleryQuery {
  /** Opaque cursor returned by the previous page. */
  cursor?: string | null;
  /** Number of containers per page, not number of photos. */
  limit?: number;
  category?: GalleryCategoryFilter;
  client?: string;
  query?: string;
}

export interface GalleryPage {
  groups: GalleryGroup[];
  nextCursor: string | null;
  totalGroups: number;
  totalPhotos: number;
}

export const GALLERY_PAGE_SIZE = 6;

const NETWORK_DELAY_MS = 450;

const wait = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Groups are built once and ordered newest first. In the real app this
 * work happens on the server; the page only ever receives one page of
 * groups at a time.
 */
const allGroups: GalleryGroup[] = (() => {
  const byKey = new Map<string, GalleryGroup>();

  for (const photo of galleryPhotos) {
    const key = `${photo.container}__${photo.jobReference}`;
    const existing = byKey.get(key);

    if (existing) {
      existing.photos.push(photo);
    } else {
      byKey.set(key, {
        id: key,
        container: photo.container,
        jobReference: photo.jobReference,
        client: photo.client,
        surveyor: photo.surveyor,
        location: photo.location,
        surveyDate: photo.surveyDate,
        photos: [photo],
      });
    }
  }

  return [...byKey.values()].sort(
    (a, b) =>
      b.surveyDate.localeCompare(a.surveyDate) ||
      a.container.localeCompare(b.container),
  );
})();

const matchesText = (photo: GalleryPhoto, term: string) =>
  [
    photo.container,
    photo.jobReference,
    photo.client,
    photo.surveyor,
    photo.category,
    photo.caption,
  ].some((value) => value.toLowerCase().includes(term));

const parseCursor = (cursor: string | null | undefined) => {
  if (!cursor) return 0;

  const offset = Number.parseInt(cursor, 10);

  return Number.isFinite(offset) && offset > 0 ? offset : 0;
};

const filterGroups = ({
  category = "All",
  client = "All",
  query = "",
}: Pick<GalleryQuery, "category" | "client" | "query">) => {
  const term = query.trim().toLowerCase();

  return allGroups.flatMap<GalleryGroup>((group) => {
    if (client !== "All" && group.client !== client) return [];

    const photos = group.photos.filter((photo) => {
      const matchesCategory =
        category === "All" || photo.category === category;
      const matchesSearch = term === "" || matchesText(photo, term);

      return matchesCategory && matchesSearch;
    });

    return photos.length === 0 ? [] : [{ ...group, photos }];
  });
};

/**
 * Prototype stand-in for `GET /gallery?cursor=…&limit=…`.
 * Filters and pagination happen before the page is returned, so the UI
 * never filters an incomplete client-side list.
 */
export const fetchPhotoGroups = async ({
  cursor = null,
  limit = GALLERY_PAGE_SIZE,
  category = "All",
  client = "All",
  query = "",
}: GalleryQuery = {}): Promise<GalleryPage> => {
  await wait(NETWORK_DELAY_MS);

  const filtered = filterGroups({ category, client, query });
  const offset = parseCursor(cursor);
  const pageSize = Math.min(Math.max(limit, 1), 24);
  const groups = filtered.slice(offset, offset + pageSize);
  const nextOffset = offset + groups.length;
  const totalPhotos = filtered.reduce(
    (total, group) => total + group.photos.length,
    0,
  );

  return {
    groups,
    nextCursor: nextOffset < filtered.length ? String(nextOffset) : null,
    totalGroups: filtered.length,
    totalPhotos,
  };
};

export const getGalleryClients = () =>
  [...new Set(galleryPhotos.map((photo) => photo.client))].sort();
