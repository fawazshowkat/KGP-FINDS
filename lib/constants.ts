export const RESOURCE_CATEGORIES = [
  "PYQs",
  "Assignments",
  "Notes",
  "Practical files",
  "Important questions",
  "Projects",
  "Lab reports",
  "Feedback",
  "Suggestions",
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th"] as const;

export const MAX_FILE_SIZE = 25 * 1024 * 1024;
export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];
