export type GalleryCategory =
  | "Exterior"
  | "Interior"
  | "Valves"
  | "Damage"
  | "Seals"
  | "Underside";

export interface GalleryPhoto {
  id: number;
  /** Full-size image, requested only inside the lightbox. */
  src: string;
  /** 480 px WebP used by the gallery grid. */
  thumb: string;
  container: string;
  jobReference: string;
  client: string;
  category: GalleryCategory;
  surveyor: string;
  capturedAt: string;
  /** ISO date, used to order groups newest first. */
  surveyDate: string;
  location: string;
  caption: string;
}

interface ContainerSpec {
  container: string;
  jobReference: string;
  client: string;
  surveyor: string;
  location: string;
  surveyDate: string;
  photoCount: number;
}

/**
 * Demo dataset. Photos are placeholder shots from Wikimedia Commons
 * (see public/gallery/CREDITS.md), reused across containers so the
 * gallery has enough groups to exercise pagination.
 */
const containerSpecs: ContainerSpec[] = [
  {
    container: "BWIU 000177 0",
    jobReference: "ID-JKT/T20264310",
    client: "Blue Water Logistics",
    surveyor: "Kurniawan",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-15",
    photoCount: 6,
  },
  {
    container: "TGHU 100455 2",
    jobReference: "ID-JKT/T20264310",
    client: "Blue Water Logistics",
    surveyor: "Nanda Saputra",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-15",
    photoCount: 5,
  },
  {
    container: "DFSU 100512 4",
    jobReference: "ID-JKT/T20264310",
    client: "Blue Water Logistics",
    surveyor: "Kurniawan",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-15",
    photoCount: 4,
  },
  {
    container: "RTMU 259022 8",
    jobReference: "ID-JKT/TSI2026705",
    client: "Ristar Logistics",
    surveyor: "Frans",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-12",
    photoCount: 5,
  },
  {
    container: "SNRU 1001553",
    jobReference: "SNGJKTSHA261691",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-09",
    photoCount: 4,
  },
  {
    container: "CSNU 100212 4",
    jobReference: "SNGJKTSHA261691",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-09",
    photoCount: 5,
  },
  {
    container: "TCLU 100313 5",
    jobReference: "SNGJKTSHA261691",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-12-09",
    photoCount: 3,
  },
  {
    container: "PCIU 136247 3",
    jobReference: "ID-JKT/T20264302",
    client: "Goodrich",
    surveyor: "Nanda Saputra",
    location: "Belawan, Indonesia",
    surveyDate: "2026-12-05",
    photoCount: 7,
  },
  {
    container: "TCLU 100249 5",
    jobReference: "ID-JKT/T20264302",
    client: "Goodrich",
    surveyor: "Nanda Saputra",
    location: "Belawan, Indonesia",
    surveyDate: "2026-12-05",
    photoCount: 4,
  },
  {
    container: "RMCU 094058 2",
    jobReference: "ID-BLW/TSI2026880",
    client: "Ristar Logistics",
    surveyor: "Frans",
    location: "Belawan, Indonesia",
    surveyDate: "2026-12-01",
    photoCount: 6,
  },
  {
    container: "TDCU 100001 4",
    jobReference: "ID-PLM/T20264288",
    client: "Tradecorp Indonesia",
    surveyor: "Rinto Francius",
    location: "Palembang, Indonesia",
    surveyDate: "2026-11-26",
    photoCount: 5,
  },
  {
    container: "EISU 210059 1",
    jobReference: "ID-BLW/T20264281",
    client: "Goodrich",
    surveyor: "Nanda Saputra",
    location: "Belawan, Indonesia",
    surveyDate: "2026-11-22",
    photoCount: 4,
  },
  {
    container: "EOLU 810025 6",
    jobReference: "KBS26-00350",
    client: "Ebest",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-11-18",
    photoCount: 5,
  },
  {
    container: "SNRU 1001358",
    jobReference: "KBS26-00359",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-11-14",
    photoCount: 4,
  },
  {
    container: "TLLU 906209 9",
    jobReference: "ID-BLW/TSI2026791",
    client: "M&S Logistics",
    surveyor: "Frans",
    location: "Belawan, Indonesia",
    surveyDate: "2026-11-10",
    photoCount: 6,
  },
  {
    container: "HGTU 402118 2",
    jobReference: "ID-JKT/T20264260",
    client: "Hytech Energy Logistik",
    surveyor: "Kurniawan",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-11-06",
    photoCount: 5,
  },
  {
    container: "SEGU 8156597",
    jobReference: "SNGJKTSHA261588",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-11-02",
    photoCount: 4,
  },
  {
    container: "SLZU 2632228",
    jobReference: "SNGJKTSHA261512",
    client: "Samudera Naga Global",
    surveyor: "Kurniawan",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-10-29",
    photoCount: 5,
  },
  {
    container: "BWIU 000204 6",
    jobReference: "ID-JKT/T20264231",
    client: "Blue Water Logistics",
    surveyor: "Rinto Francius",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-10-24",
    photoCount: 6,
  },
  {
    container: "RTMU 259044 1",
    jobReference: "ID-BLW/TSI2026742",
    client: "Ristar Logistics",
    surveyor: "Frans",
    location: "Belawan, Indonesia",
    surveyDate: "2026-10-19",
    photoCount: 4,
  },
  {
    container: "SNRU 1001867",
    jobReference: "KBS26-00358",
    client: "Samudera Naga Global",
    surveyor: "Denny Suhendar",
    location: "Jakarta, Indonesia",
    surveyDate: "2026-10-15",
    photoCount: 5,
  },
  {
    container: "PCIU 136290 7",
    jobReference: "ID-BLW/T20264218",
    client: "Goodrich",
    surveyor: "Nanda Saputra",
    location: "Belawan, Indonesia",
    surveyDate: "2026-10-09",
    photoCount: 4,
  },
  {
    container: "TDCU 100142 9",
    jobReference: "ID-PLM/T20264202",
    client: "Tradecorp Indonesia",
    surveyor: "Rinto Francius",
    location: "Palembang, Indonesia",
    surveyDate: "2026-10-03",
    photoCount: 5,
  },
];

const categorySequence: GalleryCategory[] = [
  "Exterior",
  "Interior",
  "Valves",
  "Damage",
  "Seals",
  "Underside",
];

const captions: Record<GalleryCategory, string[]> = {
  Exterior: [
    "Right side — shell condition.",
    "Left side — frame and walkway.",
    "Front frame and markings.",
  ],
  Interior: [
    "Interior shell after cleaning.",
    "Interior floor and walls.",
    "Manlid opening — interior view.",
  ],
  Valves: [
    "Manlid and valve compartment.",
    "Bottom outlet valve inspection.",
    "Top valves and fittings.",
  ],
  Damage: [
    "Locking bar corrosion — minor.",
    "Minor surface rust on frame.",
    "Corner casting condition.",
  ],
  Seals: [
    "Manlid seal number verification.",
    "Airline seal number.",
    "Bottom outlet seal number.",
  ],
  Underside: [
    "Underside frame condition.",
    "Bottom structure inspection.",
    "Underside coating check.",
  ],
};

const imagePool: Record<GalleryCategory, string[]> = {
  Exterior: ["01", "04", "02"],
  Interior: ["05", "05", "05"],
  Valves: ["03", "03", "06"],
  Damage: ["06", "03", "06"],
  Seals: ["03", "06", "03"],
  Underside: ["07", "07", "08"],
};

const monthLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const formatDate = (isoDate: string) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const label = monthLabels[(month ?? 1) - 1] ?? "Jan";

  return `${day} ${label} ${year}`;
};

const buildPhotos = (): GalleryPhoto[] => {
  let nextId = 1;

  return containerSpecs.flatMap((spec, groupIndex) =>
    Array.from({ length: spec.photoCount }, (_, photoIndex) => {
      const category =
        categorySequence[
          (groupIndex + photoIndex) % categorySequence.length
        ] ?? "Exterior";
      const variant = (groupIndex + photoIndex) % 3;
      const image = imagePool[category][variant] ?? "01";
      const minutes = 8 * 60 + 15 + photoIndex * 7;
      const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
        minutes % 60,
      ).padStart(2, "0")}`;
      const captionList = captions[category];

      return {
        id: nextId++,
        src: `/gallery/${image}.jpg`,
        thumb: `/gallery/thumbs/${image}.webp`,
        container: spec.container,
        jobReference: spec.jobReference,
        client: spec.client,
        category,
        surveyor: spec.surveyor,
        capturedAt: `${formatDate(spec.surveyDate)} · ${time}`,
        surveyDate: spec.surveyDate,
        location: spec.location,
        caption: captionList[variant] ?? captionList[0] ?? "",
      };
    }),
  );
};

export const galleryPhotos: GalleryPhoto[] = buildPhotos();

export const galleryCategories: GalleryCategory[] = [
  "Exterior",
  "Interior",
  "Valves",
  "Damage",
  "Seals",
  "Underside",
];
