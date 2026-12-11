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

export interface GalleryJob {
  /** Stable key: the job reference. */
  id: string;
  jobReference: string;
  client: string;
  location: string;
  /** One or more surveyors when the job was split across units. */
  surveyor: string;
  surveyDate: string;
  units: GalleryGroup[];
  photoCount: number;
}

export type GalleryCategoryFilter = "All" | GalleryCategory;

export interface GalleryQuery {
  /** Opaque cursor returned by the previous page. */
  cursor?: string | null;
  /** Number of jobs per page, not number of photos. */
  limit?: number;
  category?: GalleryCategoryFilter;
  client?: string;
  query?: string;
}

export interface GalleryPage {
  jobs: GalleryJob[];
  nextCursor: string | null;
  totalJobs: number;
  totalUnits: number;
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

/** Roll unit groups up into one entry per job for the gallery cards. */
const groupIntoJobs = (groups: GalleryGroup[]): GalleryJob[] => {
  const byJob = new Map<string, GalleryJob>();

  for (const group of groups) {
    const existing = byJob.get(group.jobReference);

    if (existing) {
      existing.units.push(group);
      existing.photoCount += group.photos.length;
      if (!existing.surveyor.includes(group.surveyor)) {
        existing.surveyor = `${existing.surveyor}, ${group.surveyor}`;
      }
    } else {
      byJob.set(group.jobReference, {
        id: group.jobReference,
        jobReference: group.jobReference,
        client: group.client,
        location: group.location,
        surveyor: group.surveyor,
        surveyDate: group.surveyDate,
        units: [group],
        photoCount: group.photos.length,
      });
    }
  }

  return [...byJob.values()].sort(
    (a, b) =>
      b.surveyDate.localeCompare(a.surveyDate) ||
      a.jobReference.localeCompare(b.jobReference),
  );
};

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

  const jobs = groupIntoJobs(filterGroups({ category, client, query }));
  const offset = parseCursor(cursor);
  const pageSize = Math.min(Math.max(limit, 1), 24);
  const pageJobs = jobs.slice(offset, offset + pageSize);
  const nextOffset = offset + pageJobs.length;

  return {
    jobs: pageJobs,
    nextCursor: nextOffset < jobs.length ? String(nextOffset) : null,
    totalJobs: jobs.length,
    totalUnits: jobs.reduce((total, job) => total + job.units.length, 0),
    totalPhotos: jobs.reduce((total, job) => total + job.photoCount, 0),
  };
};

export const getGalleryClients = () =>
  [...new Set(galleryPhotos.map((photo) => photo.client))].sort();
