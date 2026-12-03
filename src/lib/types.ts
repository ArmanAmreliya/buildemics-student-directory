export interface ProfileLinks {
  github?: string;
  linkedin?: string;
  website?: string;
  scholar?: string;
}

export interface ProjectDTO {
  id?: string;
  title: string;
  description: string;
  category: "Research" | "Project" | "Publication" | "Open Source" | string;
  url: string;
  tags: string[];
  highlight?: string;
}

export interface PublicProfileDTO {
  id: string;
  slug: string;
  name: string;
  email?: string; // omitted if hideEmail is true
  school?: string; // omitted if hideSchool is true
  grade?: string; // omitted if hideGrade is true
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  links: ProfileLinks;
  isBuildemicsResearcher: boolean;
  mentorNote: string;
  projects: ProjectDTO[];
  updatedAt: string;
  matchReason?: string;
  relevanceScore?: number;
}

export interface FullProfileDTO extends PublicProfileDTO {
  userId: string;
  rawSchool: string;
  rawGrade: string;
  rawEmail: string;
  resumeFileName: string;
  consentPublic: boolean;
  hideSchool: boolean;
  hideGrade: boolean;
  hideEmail: boolean;
  aiGeneratedAt: string | null;
}
