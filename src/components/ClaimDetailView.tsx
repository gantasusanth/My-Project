import { useState } from 'react';
import { formatCurrency, getClaimTotal, usePortal } from '../context/PortalContext';
import { LineItem } from '../types';

export function ClaimDetailView() {
  const { claims, selectedClaimId, navigate, withdrawClaim } = usePortal();
  const [withdrawNotice, setWithdrawNotice] = useState<string | null>(null);
  const [previewReceipt, setPreviewReceipt] = useState<LineItem | null>(null);

  const claim = claims.find((c) => c.id === selectedClaimId) || claims[0];

  if (!claim) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-light-surface p-gutter-xl gap-gutter-md">
        <p className="font-body text-body-lg text-light-on-surface">Claim not found.</p>
        <button
          type="button"
          onClick={() => navigate('my-claims')}
          className="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Back to My claims
        </button>
      </div>
    );
  }

  const total = getClaimTotal(claim);
  const allReceiptsAttached = claim.lineItems.every((item) => Boolean(item.receiptName));

  const handleWithdraw = () => {
    withdrawClaim(claim.id);
    setWithdrawNotice(`${claim.id} has been moved back to your saved drafts.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => navigate('my-claims')}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap shrink-0 transition-colors duration-120 ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">My claims</span>
            </button>
            <span className="h-4 w-px bg-light-outline-variant shrink-0" aria-hidden="true" />
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface truncate">
              {claim.id}
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {claim.status === 'pending' ? (
              <button
                type="button"
                onClick={handleWithdraw}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span>Withdraw claim</span>
              </button>
            ) : claim.status === 'draft' || claim.status === 'returned' ? (
              <button
                type="button"
                onClick={() => navigate('submit-claim', { editClaimId: claim.id })}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  edit
                </span>
                <span>Edit &amp; submit</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  print
                </span>
                <span>Print summary</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Detail Content */}
      <main className="flex-1 w-full max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Claim Header Summary */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {claim.status === 'pending' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    schedule
                  </span>
                  <span>Pending manager approval</span>
                </span>
              )}
              {(claim.status === 'reimbursed' || claim.status === 'approved') && (
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Reimbursed</span>
                </span>
              )}
              {claim.status === 'draft' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-variant text-light-on-surface font-label text-label-sm"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    undo
                  </span>
                  <span>Saved draft</span>
                </span>
              )}
              {claim.status === 'returned' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    undo
                  </span>
                  <span>Returned for edits</span>
                </span>
              )}
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Submitted {claim.submittedDate}
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {claim.title}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
              {claim.purpose}
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-gutter-xs shrink-0">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Total reimbursement
            </span>
            <span className="font-mono text-display-lg-mobile md:text-display-lg tabular-nums text-light-on-surface">
              {formatCurrency(total)}
            </span>
          </div>
        </section>

        {/* Two-Column Detail Split: Line Items (2/3) + Approval Timeline (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-xl items-start">
          {/* Left 2/3: Key Attributes + Itemized Line Items */}
          <section className="lg:col-span-2 flex flex-col gap-gutter-lg">
            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Employee</span>
                <span className="font-label text-label-lg text-light-on-surface">{claim.employeeName}</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Cost center</span>
                <span className="font-mono text-mono-md text-light-on-surface">{claim.costCenter}</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Category</span>
                <span className="font-body text-body-md text-light-on-surface">
                  {claim.category.split('&')[0].trim()}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Payout method</span>
                <span className="font-body text-body-md text-light-on-surface">{claim.payoutMethod}</span>
              </div>
            </article>

            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
              <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Itemized expenses ({claim.lineItems.length})
                </h2>
                {allReceiptsAttached ? (
                  <span className="font-label text-label-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-sm whitespace-nowrap">
                    All receipts attached
                  </span>
                ) : (
                  <span className="font-label text-label-sm text-on-warning-container bg-warning-container px-gutter-sm py-gutter-xs rounded-sm whitespace-nowrap">
                    Receipt missing
                  </span>
                )}
              </header>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                      Merchant
                    </th>
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                      Date
                    </th>
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant">
                      Receipt
                    </th>
                    <th className="px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-surface-container">
                  {claim.lineItems.map((item) => {
                    const formattedDate = item.date.includes('-')
                      ? new Date(item.date + 'T12:00:00').toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : item.date;
                    return (
                      <tr key={item.id}>
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex flex-col">
                            <span className="font-label text-label-lg text-light-on-surface">
                              {item.merchant}
                            </span>
                            <span className="font-label text-label-sm text-light-on-surface-variant">
                              {item.description}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md tabular-nums text-light-on-surface-variant whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="px-gutter-lg py-gutter-md">
                          {item.receiptName ? (
                            <button
                              type="button"
                              onClick={() => setPreviewReceipt(item)}
                              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                description
                              </span>
                              <span>{item.receiptName}</span>
                            </button>
                          ) : (
                            <span className="font-label text-label-sm text-warning">Pending upload</span>
                          )}
                        </td>
                        <td className="px-gutter-lg py-gutter-md text-right font-mono text-mono-md tabular-nums text-light-on-surface whitespace-nowrap">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </article>
          </section>

          {/* Right 1/3: Approval Timeline */}
          <aside className="flex flex-col gap-gutter-md">
            <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
              <h2 className="font-title text-title-md text-light-on-surface">Approval timeline</h2>

              <ol className="flex flex-col gap-gutter-lg">
                {claim.timeline.map((step) => {
                  const circleClass =
                    step.state === 'completed'
                      ? 'bg-success-container text-on-success-container'
                      : step.state === 'current'
                      ? 'bg-warning-container text-on-warning-container'
                      : step.state === 'returned'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-surface-container-high text-light-on-surface-variant';
                  const titleClass =
                    step.state === 'upcoming'
                      ? 'text-light-on-surface-variant'
                      : 'text-light-on-surface';

                  return (
                    <li key={step.id} className="flex items-start gap-gutter-md">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${circleClass}`}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {step.icon}
                        </span>
                      </span>
                      <div className="flex flex-col gap-gutter-xs">
                        <span className={`font-label text-label-lg ${titleClass}`}>{step.title}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          {step.subtitle}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </article>

            {withdrawNotice && (
              <div
                role="status"
                className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
              >
                <p className="font-body text-body-md text-light-on-surface">{withdrawNotice}</p>
                <button
                  type="button"
                  onClick={() => navigate('submit-claim', { editClaimId: claim.id })}
                  className="self-start font-label text-label-sm text-light-primary hover:underline"
                >
                  Open in claim editor
                </button>
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Receipt Preview Modal */}
      {previewReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Receipt preview"
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-gutter-md"
          onClick={() => setPreviewReceipt(null)}
        >
          <article
            className="w-full max-w-md rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-gutter-md border-b border-light-surface-container pb-gutter-sm">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                  description
                </span>
                <span className="font-title text-title-md text-light-on-surface truncate">
                  {previewReceipt.receiptName}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close receipt preview"
                onClick={() => setPreviewReceipt(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm font-mono text-mono-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Merchant</span>
                <span className="text-light-on-surface">{previewReceipt.merchant}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Item</span>
                <span className="text-light-on-surface">{previewReceipt.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Date</span>
                <span className="tabular-nums text-light-on-surface">{previewReceipt.date}</span>
              </div>
              <div className="flex justify-between border-t border-light-outline-variant pt-gutter-sm mt-gutter-xs">
                <span className="text-light-on-surface-variant">Verified Total</span>
                <span className="tabular-nums text-light-on-surface font-semibold">
                  {formatCurrency(previewReceipt.amount)}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Done
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
