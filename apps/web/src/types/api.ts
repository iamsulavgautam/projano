// Shared API response types mirroring the NestJS Prisma models

export type ProjectStatus = 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
export type PaymentStatus = 'PENDING' | 'RECEIVED' | 'OVERDUE' | 'CANCELLED';
export type DocumentCategory =
  | 'CONTRACT'
  | 'INVOICE'
  | 'DESIGN_ASSET'
  | 'REPORT'
  | 'PROPOSAL'
  | 'OTHER';
export type NotificationType =
  | 'PAYMENT_NOTIFICATION'
  | 'MILESTONE_COMPLETED'
  | 'PROJECT_STATUS_CHANGED'
  | 'DOCUMENT_UPLOADED'
  | 'GENERAL';

export interface Admin {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  notes: string | null;
  accessTokenHint: string;
  isActive: boolean;
  createdAt: string;
}

export interface ClientDashboardOverview {
  totalProjects: number;
  pendingProjects: number;
  completedProjects: number;
  amountToPay: { currency: string; amount: number }[];
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  budgetTotal: string;
  currency: string;
  budgetedHours: string;
  startDate: string | null;
  targetEndDate: string | null;
  actualEndDate: string | null;
  clientId: string;
  client?: { id: string; name: string; company: string | null };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  currency: string;
  budgetTotal: number;
  budgetedHours: number;
  startDate: string | null;
  targetEndDate: string | null;
  actualEndDate: string | null;
  createdAt: string;
  client: { id: string; name: string; company: string | null };
  financials: {
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    remaining: number;
    percentPaid: number;
  };
  timeTracking: { actualHours: number; percentUsed: number };
  milestoneStats: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    blocked: number;
  };
  taskStats: {
    total: number;
    done: number;
    inProgress: number;
    todo: number;
    blocked: number;
  };
}

export interface Milestone {
  id: string;
  title: string;
  description: string | null;
  status: MilestoneStatus;
  sortOrder: number;
  allocatedAmount: string | null;
  allocatedHours: string | null;
  dueDate: string | null;
  estimatedDays: number | null;
  actualDays: number | null;
  completedAt: string | null;
  projectId: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  sortOrder: number;
  estimatedHours: string | null;
  actualHours: string | null;
  dueDate: string | null;
  milestoneId: string | null;
  milestone?: { id: string; title: string } | null;
  projectId: string;
  createdAt: string;
}

export interface PaymentNotification {
  id: string;
  message: string | null;
  transactionReference: string | null;
  isReviewed: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  description: string | null;
  referenceNote: string | null;
  dueDate: string | null;
  receivedAt: string | null;
  projectId: string;
  createdAt: string;
  notifications?: PaymentNotification[];
}

export interface Document {
  id: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  category: DocumentCategory;
  description: string | null;
  projectId: string;
  uploadedBy: { id: string; name: string };
  createdAt: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  relatedId: string | null;
  relatedType: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  type: string;
  description: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  project?: { id: string; name: string } | null;
  admin?: { id: string; name: string } | null;
  client?: { id: string; name: string } | null;
}
