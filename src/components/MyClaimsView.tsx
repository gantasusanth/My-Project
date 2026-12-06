import { useMemo, useState } from 'react';
import { formatCurrency, getClaimTotal, usePortal } from '../context/PortalContext';
import { ClaimStatus } from '../types';
import { AppHeader } from './AppHeader';

type FilterTab = 'all' | 'pending' | 'reimbursed' | 'draft';

function StatusBadge({ status }: { status: ClaimStatus }) {
  if (status === 'reimbursed' || status === 'approved') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          check_circle
        </span>
        <span>{status === 'approved' ? 'Approved' : 'Reimbursed'}</span>
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          schedule
        </span>
        <span>Pending approval</span>
      </span>
    );
  }
  if (status === 'returned') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          undo
        </span>
        <span>Returned for edits</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-variant text-light-on-surface font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        edit_note
      </span>
      <span>Draft</span>
    </span>
  );
}

export function MyClaimsView() {
  const { claims, activePersona, settings, navigate } = usePortal();
  const [filter, setFilter] = useState<FilterTab>('all');

  const myClaims = useMemo(() => {
    if (activePersona.isManager) {
      return claims.filter((c) => c.employeeId === 'maya');
    }
    return claims.filter(
      (c) =>
        c.employeeId === activePersona.id ||
        c.employeeName.toLowerCase() === activePersona.name.toLowerCase() ||
        c.employeeId === 'maya',
    );
  }, [claims, activePersona]);

  const pendingClaims = myClaims.filter((c) => c.status === 'pending');
  const reimbursedClaims = myClaims.filter((c) => c.status === 'reimbursed' || c.status === 'approved');
  const draftClaims = myClaims.filter((c) => c.status === 'draft' || c.status === 'returned');

  const pendingTotal = pendingClaims.reduce((sum, c) => sum + getClaimTotal(c), 0);
  const reimbursedYtd = 2066.75 + reimbursedClaims.reduce((sum, c) => sum + getClaimTotal(c), 0);
  const draftTotal = draftClaims.reduce((sum, c) => sum + getClaimTotal(c), 0);

  const visibleClaims = useMemo(() => {
    if (filter === 'all') return myClaims;
    if (filter === 'draft') return myClaims.filter((c) => c.status === 'draft' || c.status === 'returned');
    if (filter === 'reimbursed')
      return myClaims.filter((c) => c.status === 'reimbursed' || c.status === 'approved');
    return myClaims.filter((c) => c.status === filter);
  }, [myClaims, filter]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <AppHeader />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Page Heading */}
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            My expense claims
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
            Track active approvals, resume saved drafts, and review past reimbursements.
          </p>
        </section>

        {/* Glanceable Summary Metrics */}
        <section aria-label="Expense summary" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Pending approval
              </span>
              <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">
                schedule
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">
              {formatCurrency(pendingTotal)}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {pendingClaims.length} {pendingClaims.length === 1 ? 'claim' : 'claims'} awaiting Jordan Patel
            </span>
          </article>

          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Reimbursed YTD
              </span>
              <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">
                payments
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">
              {formatCurrency(reimbursedYtd)}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Direct deposit to Chase •••• {settings.bankAccountMask}
            </span>
          </article>

          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Saved drafts
              </span>
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                edit_note
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">
              {formatCurrency(draftTotal)}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {draftClaims.length} {draftClaims.length === 1 ? 'draft' : 'drafts'} ready to complete
            </span>
          </article>
        </section>

        {/* Claims Filter & Table */}
        <section aria-labelledby="claims-table-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <h2 id="claims-table-heading" className="font-headline text-headline-md text-light-on-surface">
              Recent claims
            </h2>

            <div
              role="tablist"
              aria-label="Filter claims by status"
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant self-start sm:self-auto"
            >
              {(
                [
                  { id: 'all', label: `All (${myClaims.length})` },
                  { id: 'pending', label: 'Pending' },
                  { id: 'reimbursed', label: 'Reimbursed' },
                  { id: 'draft', label: 'Drafts' },
                ] as { id: FilterTab; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      active
                        ? 'bg-light-surface-container-lowest text-light-on-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleClaims.length === 0 ? (
            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant" aria-hidden="true">
                receipt_long
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-light-on-surface">No claims in this status</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Switch filters or start a new expense claim to route receipts for reimbursement.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('submit-claim', { editClaimId: null })}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span>Submit a new claim</span>
              </button>
            </article>
          ) : (
            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      Claim
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      Category
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      Submitted
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-surface-container">
                  {visibleClaims.map((claim) => {
                    const total = getClaimTotal(claim);
                    const count = claim.lineItems.length;
                    const isDraftOrReturned = claim.status === 'draft' || claim.status === 'returned';
                    return (
                      <tr
                        key={claim.id}
                        onClick={() => navigate('claim-detail', { claimId: claim.id })}
                        className="cursor-pointer hover:bg-light-surface-container-low transition-colors duration-120 ease-state-change"
                      >
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex flex-col gap-gutter-xs">
                            <span className="font-title text-title-md text-light-on-surface">
                              {claim.title}
                            </span>
                            <span className="font-mono text-label-sm tabular-nums text-light-on-surface-variant">
                              {claim.id} · {count} {count === 1 ? 'line item' : 'line items'}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                          {claim.category}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md tabular-nums text-light-on-surface-variant whitespace-nowrap">
                          {claim.submittedDate}
                        </td>
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex items-center gap-gutter-sm">
                            <StatusBadge status={claim.status} />
                            {isDraftOrReturned && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('submit-claim', { editClaimId: claim.id });
                                }}
                                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                              >
                                Resume
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md text-right font-mono text-mono-md tabular-nums text-light-on-surface whitespace-nowrap">
                          {formatCurrency(total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
