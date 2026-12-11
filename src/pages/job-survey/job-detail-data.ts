import type { GalleryPhoto } from "../photo-gallery/gallery-data.ts";
import { galleryPhotos } from "../photo-gallery/gallery-data.ts";
import type { Job } from "./job-survey-data.ts";

export type ChecklistResult = "YES" | "NO" | "FIT" | "UNFIT";

export interface ChecklistRow {
  label: string;
  result: ChecklistResult;
  remarks?: string;
}

export interface ContainerEquipment {
  cscApproval: string;
  manufactureDate: string;
  lastTest: string;
  maxGross: string;
  payload: string;
  tare: string;
  capacity: string;
}

export interface ContainerDetail {
  number: string;
  type: string;
  surveyor: string | null;
  /** Set when the surveyor accepted the assignment in the mobile app. */
  acceptedAt: string | null;
  /** Reviewer approval for this unit. */
  approvedAt: string | null;
  /** Reviewer note when the unit is sent back to the surveyor. */
  revisionNote: string | null;
  revisionRequestedAt: string | null;
  status: "Completed" | "Needs Review" | "In Progress" | "Pending";
  equipment: ContainerEquipment;
  exterior: ChecklistRow[];
  interior: ChecklistRow[];
  valves: ChecklistRow[];
  seals: { manlid: string; airline: string; bottom: string };
  remarks: string;
  nextCargo: string;
  photos: GalleryPhoto[];
  issueCount: number;
}

const exteriorLabels = [
  "Frame, tank and walkways",
  "Manlid and valve compartment",
  "Serial numbers and statutory markings",
  "Cargo labels removed",
];

const interiorLabels = [
  "Free from odor",
  "Clean and free from cargo and contamination",
  "Dry",
  "Pitting",
  "Discoloration",
];

const valveRows: { label: string; remarks?: string }[] = [
  { label: "Valves" },
  { label: "Available steam heating pipeline" },
  { label: "Syphon tubes fitted" },
  { label: "Spillage drain tubes clear" },
  { label: "Bottom outlet", remarks: "BUTTERFLY VALVE" },
  { label: "Manlid gasket", remarks: "PTFE" },
  { label: "Tank has been steam clean", remarks: "WITNESS BY TCSE" },
  { label: "Steam tube leak check", remarks: "NOT WITNESS" },
  { label: "Gas free entry permit issued" },
];

const containerPrefixes = ["TCLU", "TGHU", "BMOU", "DFSU", "CSNU"];

const generateContainerNumber = (jobId: number, index: number) => {
  const prefix = containerPrefixes[(jobId + index) % containerPrefixes.length];
  const serial = String(100000 + jobId * 37 + index * 101).slice(-6);
  return `${prefix} ${serial} ${(jobId + index) % 10}`;
};

const groupPhotosByJob = (reference: string) => {
  const map = new Map<string, GalleryPhoto[]>();

  for (const photo of galleryPhotos) {
    if (photo.jobReference !== reference) continue;
    const group = map.get(photo.container) ?? [];
    group.push(photo);
    map.set(photo.container, group);
  }

  return map;
};

const sealNumber = (jobId: number, index: number, offset: number) =>
  String(400000 + jobId * 97 + index * 13 + offset).slice(-6);

const buildChecklist = (
  labels: string[],
  issueIndex: number | null,
  issueRemark: string,
  resultWhenClean: ChecklistResult = "YES",
): ChecklistRow[] =>
  labels.map((label, index) => ({
    label,
    result: index === issueIndex ? "NO" : resultWhenClean,
    remarks: index === issueIndex ? issueRemark : undefined,
  }));

export const buildJobUnitNumbers = (job: Job): string[] => {
  const gallery = groupPhotosByJob(job.reference);
  const numbers = [...gallery.keys()];

  if (job.containers?.length) {
    for (const container of job.containers) {
      if (!numbers.includes(container.number)) numbers.push(container.number);
    }
  }

  while (numbers.length < job.units) {
    numbers.push(generateContainerNumber(job.id, numbers.length));
  }

  return numbers;
};

export const buildJobContainers = (job: Job): ContainerDetail[] => {
  const gallery = groupPhotosByJob(job.reference);
  const numbers = buildJobUnitNumbers(job);

  const submitted = job.status === "Needs Review" || job.status === "Completed";

  return numbers.map((number, index) => {
    const photos = gallery.get(number) ?? [];
    const unit = job.containers?.find((container) => container.number === number);
    const type = unit?.type ?? "ISO Tank";
    const acceptedAt = unit?.acceptedAt ?? null;
    const needsReview = job.status === "Needs Review";
    const hasIssue = submitted && needsReview && index === 0;
    const tare = 5520 + index * 20;

    const exterior = buildChecklist(
      exteriorLabels,
      hasIssue ? 3 : null,
      "Cargo label residue on the frame; depot cleaned before resubmission.",
    );
    const interior = buildChecklist(
      interiorLabels,
      hasIssue ? 0 : null,
      "Light odor detected; tank was cleaned and re-inspected.",
    );
    const valves: ChecklistRow[] = valveRows.map((row) => ({
      label: row.label,
      result: "YES",
      remarks: row.remarks,
    }));

    const issueCount = [...exterior, ...interior, ...valves].filter(
      (row) => row.result === "NO" || row.result === "UNFIT",
    ).length;

    return {
      number,
      type,
      surveyor: unit?.surveyor ?? null,
      acceptedAt,
      approvedAt: unit?.approvedAt ?? null,
      revisionNote: unit?.revisionNote ?? null,
      revisionRequestedAt: unit?.revisionRequestedAt ?? null,
      status:
        job.status === "Completed"
          ? "Completed"
          : job.status === "Needs Review"
            ? "Needs Review"
            : acceptedAt
              ? "In Progress"
              : "Pending",
      equipment: {
        cscApproval: `CSC/ID/2024/${String(1200 + job.id * 13 + index).slice(-4)}`,
        manufactureDate: `20${14 + (index % 6)}-0${1 + (index % 9)}-1${index % 9}`,
        lastTest: `2024-0${1 + (index % 9)}-2${index % 9}`,
        maxGross: "36,000 kg",
        payload: `${(36000 - tare).toLocaleString("en-US")} kg`,
        tare: `${tare.toLocaleString("en-US")} kg`,
        capacity: "26,000 L",
      },
      exterior,
      interior,
      valves,
      seals: {
        manlid: sealNumber(job.id, index, 0),
        airline: sealNumber(job.id, index, 17),
        bottom: sealNumber(job.id, index, 31),
      },
      remarks: hasIssue
        ? "Interior odor noted during inspection. Depot cleaned the tank and it was re-inspected before submission."
        : "Tank clean, dry and free from residue. Seals applied and verified.",
      nextCargo: "Unknown",
      photos,
      issueCount,
    };
  });
};
