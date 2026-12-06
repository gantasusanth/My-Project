export type ScreenId =
  | 'sign-in'
  | 'my-claims'
  | 'claim-detail'
  | 'submit-claim'
  | 'visit-reports'
  | 'approvals'
  | 'profile';

export type ClaimStatus = 'pending' | 'reimbursed' | 'draft' | 'approved' | 'returned';

export interface UserPersona {
  id: string;
  name: string;
  initials: string;
  email: string;
  roleTitle: string;
  employeeCode: string;
  costCenterLabel: string;
  managerName: string;
  territory?: string;
  isManager: boolean;
  isSales: boolean;
}

export interface LineItem {
  id: string;
  merchant: string;
  description: string;
  date: string;
  amount: number;
  receiptName?: string;
  receiptSize?: string;
  withinPolicy: boolean;
  policyNote?: string;
}

export interface ClaimTimelineEvent {
  id: string;
  title: string;
  subtitle: string;
  state: 'completed' | 'current' | 'upcoming' | 'returned';
  icon: 'check' | 'schedule' | 'payments' | 'undo';
}

export interface Claim {
  id: string;
  title: string;
  category: string;
  costCenter: string;
  purpose: string;
  submittedDate: string;
  status: ClaimStatus;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  payoutMethod: string;
  managerName: string;
  archiveFile: string;
  lineItems: LineItem[];
  timeline: ClaimTimelineEvent[];
}

export interface VisitReport {
  id: string;
  account: string;
  contact: string;
  date: string;
  location: string;
  mileage: number;
  outcome: string;
  notes: string;
  employeeName: string;
  employeeCode: string;
  linkedClaimId?: string;
  approvalStatus: 'pending' | 'approved' | 'returned';
}

export interface PortalSettings {
  serverHost: string;
  databaseName: string;
  dbConnected: boolean;
  localFolderPath: string;
  autoSaveLocal: boolean;
  bankName: string;
  bankAccountMask: string;
  bankVerified: boolean;
  notifyApprovals: boolean;
  notifyPayouts: boolean;
  notifyDrafts: boolean;
}
