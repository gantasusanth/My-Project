import { useMemo, useState } from 'react';
import { formatCurrency, getClaimTotal, usePortal } from '../context/PortalContext';
import { AppHeader } from './AppHeader';

type QueueFilter = 'all' | 'claim' | 'visit';

interface QueueItem {
  id: string;
  type: 'claim' | 'visit';
  title: string;
  subtitle: string;
  categoryLabel: string;
  archiveOrRateLabel: string;
  amount: number;
  statusTag: string;
  statusTone: 'success' | 'warning';
  statusIcon: string;
  employeeName: string;
  sessionDecision?: 'Approved' | 'Returned';
}

export function ApprovalsQueueView() {
  const {
    claims,
    visits,
    settings,
    managerApprovedCountOffset,
    managerApprovedTotalOffset,
    approveClaim,
    returnClaim,
    approveVisit,
    returnVisit,
    navigate,
  } = usePortal();

  const [filter, setFilter] = useState<QueueFilter>('all');
  const [toast, setToast] = useState<string>('');
  const [sessionDecisions, setSessionDecisions] = useState<
    Record<string, { label: 'Approved' | 'Returned'; tone: 'success' | 'warning' }>
  >({});

  const queueItems = useMemo<QueueItem[]>(() => {
    const items: QueueItem[] = [];

    claims.forEach((claim) => {
      if (claim.status === 'pending' || sessionDecisions[claim.id]) {
        const merchants = claim.lineItems.map((l) => l.merchant).filter(Boolean).join(', ');
        const count = claim.lineItems.length;
        const receiptsCount = claim.lineItems.filter((l) => l.receiptName).length;
        items.push({
          id: claim.id,
          type: 'claim',
          title: `${claim.title} — ${claim.employeeName} (${claim.employeeCode})`,
          subtitle: `${count} ${count === 1 ? 'line item' : 'line items'}${
            merchants ? ` (${merchants})` : ''
          } · ${receiptsCount} ${receiptsCount === 1 ? 'receipt' : 'receipts'} verified · Submitted ${
            claim.submittedDate
          }`,
          categoryLabel: claim.category,
          archiveOrRateLabel: `Local PC archive: ${claim.archiveFile}`,
          amount: getClaimTotal(claim),
          statusTag: 'Within policy',
          statusTone: 'success',
          statusIcon: 'check_circle',
          employeeName: claim.employeeName,
          sessionDecision: sessionDecisions[claim.id]?.label,
        });
      }
    });

    visits.forEach((visit) => {
      if (visit.approvalStatus === 'pending' || sessionDecisions[visit.id]) {
        items.push({
          id: visit.id,
          type: 'visit',
          title: `${visit.account} — ${visit.employeeName} (${visit.employeeCode})`,
          subtitle: `${visit.location} · Contact: ${visit.contact} · ${visit.mileage} mi round trip · Outcome: ${visit.outcome}`,
          categoryLabel: 'Sales Visit Report',
          archiveOrRateLabel: 'Rate: $0.67/mi standard mileage',
          amount: Number((visit.mileage * 0.67).toFixed(2)),
          statusTag: 'Sales visit mileage',
          statusTone: 'warning',
          statusIcon: 'directions_car',
          employeeName: visit.employeeName,
          sessionDecision: sessionDecisions[visit.id]?.label,
        });
      }
    });

    return items;
  }, [claims, visits, sessionDecisions]);

  const pendingItems = queueItems.filter((i) => !i.sessionDecision);
  const pendingTotal = pendingItems.reduce((sum, i) => sum + i.amount, 0);
  const distinctMembers = new Set(pendingItems.map((i) => i.employeeName)).size;

  const approvedThisSession = queueItems.filter((i) => i.sessionDecision === 'Approved');
  const approvedThisMonthTotal =
    managerApprovedTotalOffset + approvedThisSession.reduce((sum, i) => sum + i.amount, 0);
  const approvedThisMonthCount = managerApprovedCountOffset + approvedThisSession.length;

  const visibleItems = useMemo(() => {
    if (filter === 'all') return queueItems;
    return queueItems.filter((item) => item.type === filter);
  }, [queueItems, filter]);

  const handleDecision = (item: QueueItem, action: 'approve' | 'return') => {
    if (item.type === 'claim') {
      if (action === 'approve') approveClaim(item.id);
      else returnClaim(item.id);
    } else {
      if (action === 'approve') approveVisit(item.id);
      else returnVisit(item.id);
    }

    const label = action === 'approve' ? 'Approved' : 'Returned';
    const tone = action === 'approve' ? 'success' : 'warning';
    setSessionDecisions((prev) => ({ ...prev, [item.id]: { label, tone } }));
    setToast(
      action === 'approve'
        ? `Approved ${item.id} (${formatCurrency(item.amount)}) for payroll`
        : `Returned ${item.id} to ${item.employeeName} for edits`,
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <AppHeader />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Page Heading */}
        <section className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                verified_user
              </span>
              <span>Reporting manager view</span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Synced to {settings.databaseName} (SQL Server)
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Manager approval queue
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
            Review expense claims and sales visit reports sent by your direct reports, verify attached receipts, and approve for payroll reimbursement.
          </p>
        </section>

        {/* Glanceable Summary Metrics */}
        <section aria-label="Approval summary" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Awaiting your review
              </span>
              <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">
                pending_actions
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">
              {formatCurrency(pendingTotal)}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {pendingItems.length} {pendingItems.length === 1 ? 'submission' : 'submissions'} from{' '}
              {distinctMembers} {distinctMembers === 1 ? 'team member' : 'team members'}
            </span>
          </article>

          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Approved this month
              </span>
              <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">
                task_alt
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">
              {formatCurrency(approvedThisMonthTotal)}
            </p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {approvedThisMonthCount} claims sent to finance payroll
            </span>
          </article>

          <article className="h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Average turnaround
              </span>
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                bolt
              </span>
            </div>
            <p className="font-mono text-headline-lg tabular-nums text-light-on-surface">14 hrs</p>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Within 48-hour SLA target
            </span>
          </article>
        </section>

        {/* Filter Tabs & Approval List */}
        <section aria-labelledby="queue-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <h2 id="queue-heading" className="font-headline text-headline-md text-light-on-surface">
                Submissions for review
              </h2>
              {toast && (
                <span role="status" className="font-body text-body-md text-light-primary">
                  {toast}
                </span>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter submissions"
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant self-start sm:self-auto"
            >
              {(
                [
                  { id: 'all', label: `All (${queueItems.length})` },
                  { id: 'claim', label: 'Expense claims' },
                  { id: 'visit', label: 'Visit reports' },
                ] as { id: QueueFilter; label: string }[]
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

          {visibleItems.length === 0 ? (
            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[32px] text-success" aria-hidden="true">
                task_alt
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">Queue is clear</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                All pending submissions in this category have been reviewed.
              </p>
            </article>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {visibleItems.map((item) => {
                const decision = sessionDecisions[item.id];
                return (
                  <article
                    key={item.id}
                    className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          {item.type === 'claim' ? (
                            <button
                              type="button"
                              onClick={() => navigate('claim-detail', { claimId: item.id })}
                              className="font-mono text-mono-md tabular-nums text-light-primary hover:underline"
                            >
                              {item.id}
                            </button>
                          ) : (
                            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                              {item.id}
                            </span>
                          )}
                          <span
                            role="status"
                            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${
                              item.statusTone === 'success'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {item.statusIcon}
                            </span>
                            <span>{item.statusTag}</span>
                          </span>
                        </div>
                        <h3 className="font-title text-title-md text-light-on-surface">{item.title}</h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {item.subtitle}
                        </p>
                      </div>

                      <div className="flex flex-col md:items-end gap-gutter-xs shrink-0">
                        <span className="font-mono text-mono-lg tabular-nums text-light-on-surface">
                          {formatCurrency(item.amount)}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {item.categoryLabel}
                        </span>
                      </div>
                    </div>

                    <footer className="pt-gutter-md border-t border-light-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {item.archiveOrRateLabel}
                      </span>

                      <div className="flex items-center gap-gutter-sm justify-end">
                        {decision ? (
                          <span
                            role="status"
                            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${
                              decision.tone === 'success'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {decision.tone === 'success' ? 'check_circle' : 'undo'}
                            </span>
                            <span>{decision.label}</span>
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDecision(item, 'return')}
                              className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                            >
                              <span>Return for edits</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDecision(item, 'approve')}
                              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                check
                              </span>
                              <span>{item.type === 'claim' ? 'Approve claim' : 'Approve visit'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
