import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CLAIMS,
  INITIAL_SETTINGS,
  INITIAL_VISITS,
  PERSONAS,
} from '../data/seed';
import {
  Claim,
  LineItem,
  PortalSettings,
  ScreenId,
  UserPersona,
  VisitReport,
} from '../types';

const STORAGE_KEY = 'mane_india_portal_v1';

interface StoredState {
  claims: Claim[];
  visits: VisitReport[];
  settings: PortalSettings;
  activePersonaId: string;
  signedIn: boolean;
}

interface NewClaimPayload {
  id?: string;
  title: string;
  category: string;
  costCenter: string;
  purpose: string;
  lineItems: LineItem[];
  status: 'draft' | 'pending';
}

interface PortalContextValue {
  screen: ScreenId;
  selectedClaimId: string;
  editingClaimId: string | null;
  activePersona: UserPersona;
  signedIn: boolean;
  claims: Claim[];
  visits: VisitReport[];
  settings: PortalSettings;
  managerApprovedCountOffset: number;
  managerApprovedTotalOffset: number;
  navigate: (screen: ScreenId, options?: { claimId?: string; editClaimId?: string | null }) => void;
  signIn: (email: string) => void;
  signOut: () => void;
  switchPersona: (personaId: string) => void;
  saveClaim: (payload: NewClaimPayload) => Claim;
  withdrawClaim: (claimId: string) => void;
  approveClaim: (claimId: string) => void;
  returnClaim: (claimId: string) => void;
  logVisit: (visit: Omit<VisitReport, 'id' | 'employeeName' | 'employeeCode' | 'approvalStatus'>) => VisitReport;
  convertVisitToClaim: (visitId: string) => Claim | null;
  approveVisit: (visitId: string) => void;
  returnVisit: (visitId: string) => void;
  updateSettings: (patch: Partial<PortalSettings>) => void;
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (Array.isArray(parsed.claims) && Array.isArray(parsed.visits) && parsed.settings) {
        return {
          claims: parsed.claims,
          visits: parsed.visits,
          settings: parsed.settings,
          activePersonaId: parsed.activePersonaId || 'maya',
          signedIn: parsed.signedIn ?? true,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    claims: INITIAL_CLAIMS,
    visits: INITIAL_VISITS,
    settings: INITIAL_SETTINGS,
    activePersonaId: 'maya',
    signedIn: true,
  };
}

export function formatCurrency(val: number): string {
  const safe = Number.isFinite(val) && val >= 0 ? val : 0;
  return '$' + safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function getClaimTotal(claim: Claim): number {
  return claim.lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState<StoredState>(() => loadInitialState());
  const [claims, setClaims] = useState<Claim[]>(initial.claims);
  const [visits, setVisits] = useState<VisitReport[]>(initial.visits);
  const [settings, setSettings] = useState<PortalSettings>(initial.settings);
  const [activePersonaId, setActivePersonaId] = useState<string>(initial.activePersonaId);
  const [signedIn, setSignedIn] = useState<boolean>(initial.signedIn);
  const [screen, setScreen] = useState<ScreenId>(initial.signedIn ? 'my-claims' : 'sign-in');
  const [selectedClaimId, setSelectedClaimId] = useState<string>('CLM-2026-0419');
  const [editingClaimId, setEditingClaimId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: StoredState = {
        claims,
        visits,
        settings,
        activePersonaId,
        signedIn,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [claims, visits, settings, activePersonaId, signedIn]);

  const activePersona = PERSONAS.find((p) => p.id === activePersonaId) || PERSONAS[0];

  const navigate = (
    nextScreen: ScreenId,
    options?: { claimId?: string; editClaimId?: string | null },
  ) => {
    if (options?.claimId) {
      setSelectedClaimId(options.claimId);
    }
    if (options && 'editClaimId' in options) {
      setEditingClaimId(options.editClaimId ?? null);
    } else if (nextScreen !== 'submit-claim') {
      setEditingClaimId(null);
    }
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const signIn = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const matched = PERSONAS.find((p) => p.email.toLowerCase() === normalized);
    if (matched) {
      setActivePersonaId(matched.id);
    } else {
      setActivePersonaId('maya');
    }
    setSignedIn(true);
    setScreen(matched?.isManager ? 'approvals' : 'my-claims');
  };

  const signOut = () => {
    setSignedIn(false);
    setScreen('sign-in');
  };

  const switchPersona = (personaId: string) => {
    const exists = PERSONAS.find((p) => p.id === personaId);
    if (!exists) return;
    setActivePersonaId(personaId);
    setSignedIn(true);
    if (exists.isManager && screen === 'my-claims') {
      setScreen('approvals');
    } else if (exists.isSales && screen === 'approvals') {
      setScreen('visit-reports');
    }
  };

  const saveClaim = (payload: NewClaimPayload): Claim => {
    const todayStr = 'Dec 6, 2026';
    const existingIndex = payload.id ? claims.findIndex((c) => c.id === payload.id) : -1;
    const nextNumber = 420 + claims.length;
    const claimId = payload.id || `CLM-2026-0${nextNumber}`;
    const isPending = payload.status === 'pending';

    const newClaim: Claim = {
      id: claimId,
      title: payload.title.trim() || 'Untitled Expense Claim',
      category: payload.category,
      costCenter: payload.costCenter.split('·')[0].trim(),
      purpose: payload.purpose.trim() || 'Business expense reimbursement.',
      submittedDate: todayStr,
      status: payload.status,
      employeeId: activePersona.id === 'jordan' ? 'maya' : activePersona.id,
      employeeName: activePersona.id === 'jordan' ? 'Maya Lin' : activePersona.name,
      employeeCode:
        activePersona.id === 'jordan'
          ? 'ENG-402'
          : activePersona.employeeCode.split('·')[0].trim(),
      payoutMethod: `Chase •••• ${settings.bankAccountMask}`,
      managerName: activePersona.managerName,
      archiveFile: `${claimId}.pdf`,
      lineItems: payload.lineItems,
      timeline: isPending
        ? [
            {
              id: `tl-${Date.now()}-1`,
              title: 'Claim submitted',
              subtitle: `${activePersona.name} · ${todayStr}`,
              state: 'completed',
              icon: 'check',
            },
            {
              id: `tl-${Date.now()}-2`,
              title: 'Manager review',
              subtitle: `Assigned to ${activePersona.managerName} (Engineering Manager)`,
              state: 'current',
              icon: 'schedule',
            },
            {
              id: `tl-${Date.now()}-3`,
              title: 'ACH reimbursement',
              subtitle: 'Scheduled for next payroll cycle',
              state: 'upcoming',
              icon: 'payments',
            },
          ]
        : [
            {
              id: `tl-${Date.now()}-1`,
              title: 'Draft saved',
              subtitle: `${activePersona.name} · ${todayStr}`,
              state: 'current',
              icon: 'schedule',
            },
            {
              id: `tl-${Date.now()}-2`,
              title: 'Manager review',
              subtitle: `Pending submission to ${activePersona.managerName}`,
              state: 'upcoming',
              icon: 'schedule',
            },
            {
              id: `tl-${Date.now()}-3`,
              title: 'ACH reimbursement',
              subtitle: `Direct deposit to Chase •••• ${settings.bankAccountMask}`,
              state: 'upcoming',
              icon: 'payments',
            },
          ],
    };

    setClaims((prev) => {
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = newClaim;
        return copy;
      }
      return [newClaim, ...prev];
    });
    return newClaim;
  };

  const withdrawClaim = (claimId: string) => {
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id !== claimId) return claim;
        return {
          ...claim,
          status: 'draft',
          timeline: [
            {
              id: `tl-wd-${Date.now()}`,
              title: 'Withdrawn to draft',
              subtitle: `${claim.employeeName} · Dec 6, 2026`,
              state: 'returned',
              icon: 'undo',
            },
            ...claim.timeline.slice(1),
          ],
        };
      }),
    );
  };

  const approveClaim = (claimId: string) => {
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id !== claimId) return claim;
        return {
          ...claim,
          status: 'reimbursed',
          timeline: [
            claim.timeline[0] || {
              id: `tl-ap1-${Date.now()}`,
              title: 'Claim submitted',
              subtitle: `${claim.employeeName} · ${claim.submittedDate}`,
              state: 'completed',
              icon: 'check',
            },
            {
              id: `tl-ap2-${Date.now()}`,
              title: 'Manager approved',
              subtitle: 'Jordan Patel · Dec 6, 2026',
              state: 'completed',
              icon: 'check',
            },
            {
              id: `tl-ap3-${Date.now()}`,
              title: 'ACH reimbursement queued',
              subtitle: `Direct deposit to ${claim.payoutMethod}`,
              state: 'completed',
              icon: 'payments',
            },
          ],
        };
      }),
    );
  };

  const returnClaim = (claimId: string) => {
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id !== claimId) return claim;
        return {
          ...claim,
          status: 'returned',
          timeline: [
            claim.timeline[0] || {
              id: `tl-rt1-${Date.now()}`,
              title: 'Claim submitted',
              subtitle: `${claim.employeeName} · ${claim.submittedDate}`,
              state: 'completed',
              icon: 'check',
            },
            {
              id: `tl-rt2-${Date.now()}`,
              title: 'Returned for edits',
              subtitle: 'Jordan Patel requested updated details · Dec 6, 2026',
              state: 'returned',
              icon: 'undo',
            },
          ],
        };
      }),
    );
  };

  const logVisit = (
    visitInput: Omit<VisitReport, 'id' | 'employeeName' | 'employeeCode' | 'approvalStatus'>,
  ): VisitReport => {
    const nextNum = 115 + visits.length;
    const formattedDate = visitInput.date.includes('-')
      ? new Date(visitInput.date + 'T12:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : visitInput.date;

    const newVisit: VisitReport = {
      id: `VST-2026-0${nextNum}`,
      account: visitInput.account,
      contact: visitInput.contact,
      date: formattedDate,
      location: visitInput.location,
      mileage: visitInput.mileage,
      outcome: visitInput.outcome,
      notes: visitInput.notes,
      employeeName: activePersona.isSales ? activePersona.name : 'Devon Reyes',
      employeeCode: activePersona.isSales ? activePersona.employeeCode : 'SLS-210 · Sales',
      approvalStatus: 'pending',
    };
    setVisits((prev) => [newVisit, ...prev]);
    return newVisit;
  };

  const convertVisitToClaim = (visitId: string): Claim | null => {
    const visit = visits.find((v) => v.id === visitId);
    if (!visit) return null;
    if (visit.linkedClaimId) {
      return claims.find((c) => c.id === visit.linkedClaimId) || null;
    }

    const amount = Number((visit.mileage * 0.67).toFixed(2));
    const claimId = `CLM-2026-0${420 + claims.length}`;
    const newClaim: Claim = {
      id: claimId,
      title: `Sales Visit Mileage — ${visit.account}`,
      category: 'Client Travel & Lodging',
      costCenter: 'SLS-210',
      purpose: `On-site client visit with ${visit.contact} in ${visit.location} (${visit.mileage} mi round trip at $0.67/mi).`,
      submittedDate: visit.date,
      status: 'draft',
      employeeId: 'maya',
      employeeName: activePersona.name,
      employeeCode: activePersona.employeeCode.split('·')[0].trim(),
      payoutMethod: `Chase •••• ${settings.bankAccountMask}`,
      managerName: 'Jordan Patel',
      archiveFile: `${claimId}.pdf`,
      lineItems: [
        {
          id: `li-vst-${Date.now()}`,
          merchant: `${visit.account} Mileage`,
          description: `${visit.location} · ${visit.mileage} mi @ $0.67/mi`,
          date: '2026-12-03',
          amount,
          receiptName: `${visit.id.toLowerCase()}-mileage-log.pdf`,
          receiptSize: '84 KB',
          withinPolicy: true,
          policyNote: 'Standard IRS mileage rate ($0.67/mi)',
        },
      ],
      timeline: [
        {
          id: `tl-v1-${Date.now()}`,
          title: 'Draft created from visit report',
          subtitle: `${visit.id} · ${visit.date}`,
          state: 'current',
          icon: 'schedule',
        },
        {
          id: `tl-v2-${Date.now()}`,
          title: 'Manager review',
          subtitle: 'Pending submission to Jordan Patel',
          state: 'upcoming',
          icon: 'schedule',
        },
      ],
    };

    setClaims((prev) => [newClaim, ...prev]);
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, linkedClaimId: claimId } : v)),
    );
    return newClaim;
  };

  const approveVisit = (visitId: string) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, approvalStatus: 'approved' } : v)),
    );
  };

  const returnVisit = (visitId: string) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, approvalStatus: 'returned' } : v)),
    );
  };

  const updateSettings = (patch: Partial<PortalSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetDemoData = () => {
    setClaims(INITIAL_CLAIMS);
    setVisits(INITIAL_VISITS);
    setSettings(INITIAL_SETTINGS);
  };

  return (
    <PortalContext.Provider
      value={{
        screen,
        selectedClaimId,
        editingClaimId,
        activePersona,
        signedIn,
        claims,
        visits,
        settings,
        managerApprovedCountOffset: 8,
        managerApprovedTotalOffset: 6480.0,
        navigate,
        signIn,
        signOut,
        switchPersona,
        saveClaim,
        withdrawClaim,
        approveClaim,
        returnClaim,
        logVisit,
        convertVisitToClaim,
        approveVisit,
        returnVisit,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
