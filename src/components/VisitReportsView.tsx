import React, { useState } from 'react';
import { formatCurrency, usePortal } from '../context/PortalContext';
import { AppHeader } from './AppHeader';

export function VisitReportsView() {
  const { visits, activePersona, logVisit, convertVisitToClaim, navigate } = usePortal();

  const [account, setAccount] = useState('');
  const [contact, setContact] = useState('');
  const [date, setDate] = useState('2026-12-05');
  const [location, setLocation] = useState('');
  const [mileage, setMileage] = useState('');
  const [outcome, setOutcome] = useState('Proposal presented');
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mileageNum = Math.max(0, parseFloat(mileage) || 0);
    const created = logVisit({
      account: account.trim(),
      contact: contact.trim(),
      date,
      location: location.trim(),
      mileage: mileageNum,
      outcome,
      notes: notes.trim(),
    });
    setToast(`Visit logged for ${created.account} (${created.id}).`);
    setAccount('');
    setContact('');
    setLocation('');
    setMileage('');
    setNotes('');
  };

  const handleCreateClaim = (visitId: string) => {
    const claim = convertVisitToClaim(visitId);
    if (claim) {
      setToast(`Expense draft ${claim.id} created from visit mileage.`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <AppHeader />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Page Header with Sales-Only Access Badge */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified_user
                </span>
                <span>Sales team access only</span>
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Territory: {activePersona.territory || 'West Enterprise'}
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Sales visit reports
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
              Log on-site client meetings, track travel mileage, and convert completed visits directly into expense claims.
            </p>
          </div>
        </section>

        {/* Log a Client Visit Form */}
        <section aria-labelledby="log-visit-heading" className="flex flex-col gap-gutter-md">
          <h2 id="log-visit-heading" className="font-headline text-headline-md text-light-on-surface">
            Log a client visit
          </h2>

          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Client account</span>
                <input
                  type="text"
                  required
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="e.g. Northstar Logistics"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Primary contact</span>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. Elena Vance, VP Ops"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Visit date</span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Location</span>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Seattle, WA"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Mileage (round trip)
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="42"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Meeting outcome</span>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  <option>Proposal presented</option>
                  <option>Discovery completed</option>
                  <option>Contract renewal review</option>
                  <option>Follow-up scheduled</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs md:col-span-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Visit summary &amp; next steps
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Key takeaways, attendees, or follow-up action items"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="flex items-end justify-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add_task
                  </span>
                  <span>Log visit report</span>
                </button>
              </div>
            </form>
          </article>
        </section>

        {/* Logged Visit Reports Table */}
        <section aria-labelledby="logged-visits-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <h2 id="logged-visits-heading" className="font-headline text-headline-md text-light-on-surface">
              Logged visit reports
            </h2>
            {toast && (
              <span role="status" className="font-body text-body-md text-light-primary">
                {toast}
              </span>
            )}
          </div>

          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    Account &amp; contact
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    Date &amp; location
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    Outcome
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                    Mileage
                  </th>
                  <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant text-right">
                    Expense claim
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container">
                {visits.map((visit) => {
                  const estAmount = visit.mileage * 0.67;
                  return (
                    <tr key={visit.id} className="hover:bg-light-surface-container-low transition-colors">
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-light-on-surface">
                            {visit.account}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface-variant">
                            {visit.contact}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex flex-col">
                          <span className="font-body text-body-md tabular-nums text-light-on-surface whitespace-nowrap">
                            {visit.date}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            {visit.location}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                        {visit.outcome}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums text-light-on-surface whitespace-nowrap">
                        {visit.mileage} mi
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                        {visit.linkedClaimId ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (visit.linkedClaimId && visit.linkedClaimId !== 'CLM-2026-0408') {
                                navigate('submit-claim', { editClaimId: visit.linkedClaimId });
                              } else {
                                navigate('my-claims');
                              }
                            }}
                            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm hover:opacity-90"
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              check_circle
                            </span>
                            <span>Linked · {visit.linkedClaimId}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCreateClaim(visit.id)}
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-high transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              receipt_long
                            </span>
                            <span>Create claim ({formatCurrency(estAmount)})</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </article>
        </section>
      </main>
    </div>
  );
}
