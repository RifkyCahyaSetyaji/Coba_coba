export type UserRole =
  | "SUPERADMIN"
  | "LAB_HEAD"
  | "LECTURER"
  | "STUDENT"
  | "ADMIN"
  | "AUDITOR";

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone: string;
  institutionId: string;
  isVerified: boolean;
  isActive: boolean;
  passwordHash: string;
  createdAt: string;
}

export type SafeUser = Omit<User, "passwordHash">;

export interface ResearchGroup {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface MemberProfile {
  id: string;
  userId: string;
  memberType: "LECTURER" | "STUDENT" | "ALUMNI" | "EXTERNAL";
  status: "PENDING" | "ACTIVE" | "INACTIVE" | "REJECTED";
  researchGroupId: string | null;
  expertise: string;
  generation: string;
  programStudy: string;
  position: string;
  joinedAt: string;
  notes: string;
  createdAt: string;
}

export interface LabActivity {
  id: string;
  title: string;
  activityType: "RESEARCH" | "SERVICE" | "TRAINING" | "INTERNAL" | "INDUSTRY";
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  participantIds: string[];
  createdAt: string;
}

export interface OrganizationUnit {
  id: string;
  name: string;
  parentId: string | null;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  abstract: string;
  scheme: "INTERNAL" | "DIPA" | "NATIONAL" | "INDUSTRY" | "INTERNATIONAL" | "INDEPENDENT";
  status: "DRAFT" | "PROPOSAL" | "REVIEW" | "FUNDED" | "ONGOING" | "COMPLETED" | "CANCELLED";
  researchGroupId: string | null;
  leaderId: string | null;
  memberIds: string[];
  fundingSource: string;
  budget: number;
  startDate: string;
  endDate: string;
  keywords: string;
  expectedOutputs: string;
  risks: string;
  createdAt: string;
}

export interface CommunityServiceProject {
  id: string;
  title: string;
  partnerName: string;
  status: "DRAFT" | "PROPOSAL" | "ONGOING" | "COMPLETED" | "CANCELLED";
  leaderId: string | null;
  fundingSource: string;
  budget: number;
  startDate: string;
  endDate: string;
  outputSummary: string;
  outcomeSummary: string;
  createdAt: string;
}

export interface Publication {
  id: string;
  title: string;
  publicationType: "JOURNAL" | "CONFERENCE" | "BOOK" | "IPR" | "OTHER";
  indexing: "SCOPUS_Q1" | "SCOPUS_Q2" | "SCOPUS_Q3" | "SCOPUS_Q4" | "SINTA_1" | "SINTA_2" | "SINTA_3" | "NON_INDEXED";
  authorIds: string[];
  projectId: string | null;
  venue: string;
  year: number;
  doi: string;
  url: string;
  citationCount: number;
  createdAt: string;
}

export interface Dataset {
  id: string;
  title: string;
  ownerId: string | null;
  projectId: string | null;
  description: string;
  dataDictionary: string;
  accessLevel: string;
  version: string;
  repositoryUrl: string;
  createdAt: string;
}

export interface SourceCodeRepository {
  id: string;
  name: string;
  projectId: string | null;
  url: string;
  technologyStack: string;
  license: string;
  visibility: string;
  createdAt: string;
}

export interface Partner {
  id: string;
  name: string;
  partnerType: "INDUSTRY" | "GOVERNMENT" | "UNIVERSITY" | "SCHOOL" | "COMMUNITY" | "ALUMNI";
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  strategicValue: string;
  createdAt: string;
}

export interface CollaborationAgreement {
  id: string;
  partnerId: string;
  title: string;
  agreementType: "MOU" | "MOA" | "IA" | "NDA" | "CONTRACT";
  status: "DRAFT" | "REVIEW" | "ACTIVE" | "EXPIRED" | "TERMINATED";
  startDate: string;
  endDate: string;
  documentUrl: string;
  scope: string;
  ownerId: string | null;
  createdAt: string;
}

export interface LabAsset {
  id: string;
  assetCode: string;
  name: string;
  category: string;
  location: string;
  status: "AVAILABLE" | "BORROWED" | "MAINTENANCE" | "RETIRED";
  acquisitionDate: string;
  value: number;
  notes: string;
  createdAt: string;
}

export interface RoomBooking {
  id: string;
  roomName: string;
  requesterId: string | null;
  purpose: string;
  startTime: string;
  endTime: string;
  status: "REQUESTED" | "APPROVED" | "REJECTED" | "CANCELLED";
  createdAt: string;
}

export interface KPIRecord {
  id: string;
  category: "RESEARCH" | "PUBLICATION" | "SERVICE" | "PARTNERSHIP" | "TALENT" | "FINANCE";
  name: string;
  year: number;
  targetValue: number;
  actualValue: number;
  unit: string;
  ownerId: string | null;
  notes: string;
  createdAt: string;
}

export interface ProfessionalService {
  id: string;
  title: string;
  serviceType: "TRAINING" | "CONSULTING" | "SYSTEM_DEVELOPMENT" | "DATA_ANALYTICS" | "AUDIT" | "WORKSHOP" | "OTHER";
  audience: "INTERNAL" | "EXTERNAL" | "BOTH";
  pricing: "FREE" | "PAID" | "HYBRID";
  status: "DRAFT" | "AVAILABLE" | "REQUESTED" | "ONGOING" | "COMPLETED" | "CANCELLED";
  coordinatorId: string | null;
  partnerId: string | null;
  requesterName: string;
  requesterOrganization: string;
  requesterContact: string;
  requesterEmail: string;
  description: string;
  deliverables: string;
  price: number;
  revenue: number;
  startDate: string;
  endDate: string;
  satisfactionScore: number | null;
  notes: string;
  createdAt: string;
}

export interface QualityCycleRecord {
  id: string;
  title: string;
  domain: "PRACTICUM" | "RESEARCH" | "COMMUNITY_SERVICE" | "PROFESSIONAL_SERVICE" | "FACILITY";
  stage: "PENETAPAN" | "PELAKSANAAN" | "EVALUASI" | "PENGENDALIAN" | "PENINGKATAN";
  period: string;
  ownerId: string | null;
  status: "PLANNED" | "ONGOING" | "DONE" | "NEEDS_ACTION";
  standard: string;
  implementationSummary: string;
  evaluationFindings: string;
  correctiveAction: string;
  dueDate: string;
  evidenceUrl: string;
  createdAt: string;
}

export interface WorkPlanBudget {
  id: string;
  year: number;
  programName: string;
  area: "PRACTICUM" | "RESEARCH" | "COMMUNITY_SERVICE" | "PROFESSIONAL_SERVICE" | "FACILITY" | "COMMUNICATION";
  budget: number;
  realization: number;
  fundingSource: string;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "REVISION" | "COMPLETED";
  ownerId: string | null;
  notes: string;
  createdAt: string;
}

export interface SOPDocument {
  id: string;
  code: string;
  title: string;
  area: "PRACTICUM" | "RESEARCH" | "COMMUNITY_SERVICE" | "PROFESSIONAL_SERVICE" | "FACILITY" | "GOVERNANCE";
  version: string;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "OBSOLETE";
  ownerId: string | null;
  effectiveDate: string;
  reviewDate: string;
  documentUrl: string;
  description: string;
  createdAt: string;
}

export interface PracticumCourse {
  id: string;
  courseCode: string;
  courseName: string;
  studyProgram: string;
  semester: string;
  academicYear: string;
  coordinatorId: string | null;
  moduleStatus: "DRAFT" | "READY" | "NEEDS_REVISION" | "ARCHIVED";
  moduleUrl: string;
  implementationNotes: string;
  evaluationSummary: string;
  createdAt: string;
}

export interface CurriculumSupport {
  id: string;
  studyProgram: string;
  curriculumYear: number;
  courseName: string;
  contributionType: "CPL" | "CPMK" | "MODULE" | "ASSESSMENT" | "ROADMAP";
  ownerId: string | null;
  status: "DRAFT" | "REVIEW" | "SUBMITTED" | "ACCEPTED" | "REVISION";
  recommendation: string;
  evidenceUrl: string;
  createdAt: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  area: "RESEARCH" | "INNOVATION" | "COMMUNITY_SERVICE" | "PROFESSIONAL_SERVICE";
  theme: string;
  startYear: number;
  endYear: number;
  priority: "LOW" | "MEDIUM" | "HIGH" | "STRATEGIC";
  status: "PLANNED" | "ONGOING" | "ACHIEVED" | "REVISED";
  ownerGroupId: string | null;
  ownerId: string | null;
  alignmentPolicy: string;
  expectedOutputs: string;
  createdAt: string;
}

export interface TalentProgram {
  id: string;
  title: string;
  programType: "PRACTICUM_ASSISTANT" | "RESEARCH_ASSISTANT" | "COMPETITION" | "COACHING";
  status: "PLANNED" | "OPEN" | "SELECTION" | "ONGOING" | "COMPLETED";
  coordinatorId: string | null;
  period: string;
  selectionCriteria: string;
  mentoringPlan: string;
  resultSummary: string;
  createdAt: string;
}

export interface DigitalChannel {
  id: string;
  name: string;
  channelType: "WEBSITE" | "INSTAGRAM" | "YOUTUBE" | "LINKEDIN" | "EMAIL" | "OTHER";
  url: string;
  ownerId: string | null;
  audience: string;
  status: "ACTIVE" | "INACTIVE" | "PLANNED";
  contentStrategy: string;
  lastUpdate: string;
  performanceNotes: string;
  createdAt: string;
}

export interface SatisfactionSurvey {
  id: string;
  domain: "PRACTICUM" | "RESEARCH" | "COMMUNITY_SERVICE" | "PROFESSIONAL_SERVICE" | "FACILITY";
  period: string;
  respondentSegment: string;
  score: number;
  sampleSize: number;
  summary: string;
  followUp: string;
  ownerId: string | null;
  createdAt: string;
}

export interface PerformanceReport {
  id: string;
  year: number;
  reportType: "ANNUAL" | "SEMESTER" | "SPECIAL";
  title: string;
  preparedById: string | null;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "SUBMITTED";
  executiveSummary: string;
  documentUrl: string;
  submittedAt: string;
  createdAt: string;
}

export interface HeadApproval {
  id: string;
  title: string;
  decisionType: "SOP" | "BUDGET" | "ASSISTANT_ASSIGNMENT" | "ROADMAP" | "ASSET" | "SERVICE" | "REPORT" | "OTHER";
  requesterId: string | null;
  status: "REQUESTED" | "APPROVED" | "REJECTED" | "REVISION";
  requestedAt: string;
  decidedAt: string;
  subjectReference: string;
  rationale: string;
  decisionNotes: string;
  evidenceUrl: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  username: string;
  action: string;
  path: string;
  method: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface LabDatabase {
  users: User[];
  researchGroups: ResearchGroup[];
  members: MemberProfile[];
  activities: LabActivity[];
  organizations: OrganizationUnit[];
  researchProjects: ResearchProject[];
  serviceProjects: CommunityServiceProject[];
  publications: Publication[];
  datasets: Dataset[];
  repositories: SourceCodeRepository[];
  partners: Partner[];
  agreements: CollaborationAgreement[];
  assets: LabAsset[];
  bookings: RoomBooking[];
  kpis: KPIRecord[];
  professionalServices: ProfessionalService[];
  qualityCycles: QualityCycleRecord[];
  workPlans: WorkPlanBudget[];
  sops: SOPDocument[];
  practicums: PracticumCourse[];
  curriculumSupports: CurriculumSupport[];
  roadmaps: RoadmapItem[];
  talentPrograms: TalentProgram[];
  digitalChannels: DigitalChannel[];
  satisfactionSurveys: SatisfactionSurvey[];
  performanceReports: PerformanceReport[];
  headApprovals: HeadApproval[];
  auditLogs: AuditLog[];
}

export type CollectionKey = keyof LabDatabase;
