import { useState } from 'react';
import { usePortal } from '../context/PortalContext';
import { AppHeader } from './AppHeader';

export function ProfileSettingsView() {
  const { activePersona, settings, updateSettings, signOut, resetDemoData } = usePortal();
  const [notice, setNotice] = useState<string>('');
  const [editingFolder, setEditingFolder] = useState(false);
  const [folderDraft, setFolderDraft] = useState(settings.localFolderPath);
  const [editingBank, setEditingBank] = useState(false);
  const [bankNameDraft, setBankNameDraft] = useState(settings.bankName);
  const [bankMaskDraft, setBankMaskDraft] = useState(settings.bankAccountMask);

  const handleTestConnection = () => {
    const valid = Boolean(settings.serverHost.trim() && settings.databaseName.trim());
    updateSettings({ dbConnected: valid });
    setNotice(
      valid
        ? `SQL Server connection verified (${settings.databaseName}).`
        : 'Enter a valid server host and database name.',
    );
  };

  const handleSaveFolder = () => {
    const clean = folderDraft.trim() || 'C:\\Users\\Maya.Lin\\Documents\\ManeIndia-Expenses\\';
    updateSettings({ localFolderPath: clean });
    setEditingFolder(false);
    setNotice(`Local PC folder set to ${clean}`);
  };

  const handleSaveBank = () => {
    const cleanMask = bankMaskDraft.replace(/\D/g, '').slice(-4) || '4829';
    updateSettings({
      bankName: bankNameDraft.trim() || 'JPMorgan Chase Checking',
      bankAccountMask: cleanMask,
      bankVerified: true,
    });
    setEditingBank(false);
    setNotice(`Reimbursement account updated to ${bankNameDraft} (•••• ${cleanMask}).`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <AppHeader />

      <main className="flex-1 w-full max-w-[780px] mx-auto px-gutter-lg py-section flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Profile &amp; payout settings
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
            Manage your employee cost center, direct deposit account for reimbursements, and claim notifications.
          </p>
        </section>

        {/* Employee Identity Block */}
        <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-surface-variant text-light-on-surface flex items-center justify-center shrink-0">
              <span className="font-title text-title-md">{activePersona.initials}</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {activePersona.name}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {activePersona.roleTitle} · {activePersona.email}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:items-end gap-gutter-xs">
            <span className="font-mono text-mono-md text-light-on-surface">
              {activePersona.employeeCode.split('·')[0].trim()}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Reporting manager: {activePersona.managerName}
            </span>
          </div>
        </article>

        {/* Database Connection (SQL Server / Azure SQL) */}
        <section aria-labelledby="database-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 id="database-heading" className="font-headline text-headline-md text-light-on-surface">
              Database connection
            </h2>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${
                settings.dbConnected
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                {settings.dbConnected ? 'check_circle' : 'warning'}
              </span>
              <span>{settings.dbConnected ? 'SQL Server connected' : 'Connection required'}</span>
            </span>
          </div>

          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Server host</span>
              <input
                type="text"
                value={settings.serverHost}
                onChange={(e) => updateSettings({ serverHost: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Database name</span>
              <input
                type="text"
                value={settings.databaseName}
                onChange={(e) => updateSettings({ databaseName: e.target.value })}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-xs">
              <span className="font-body text-body-md text-light-on-surface-variant">
                All submitted claims and sales visit reports sync to your SQL Server instance.
              </span>
              <button
                type="button"
                onClick={handleTestConnection}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low shrink-0"
              >
                <span>Test connection</span>
              </button>
            </div>
          </article>
        </section>

        {/* Local PC File Storage */}
        <section aria-labelledby="pc-storage-heading" className="flex flex-col gap-gutter-md">
          <h2 id="pc-storage-heading" className="font-headline text-headline-md text-light-on-surface">
            Local PC file storage
          </h2>
          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    folder_open
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-title text-title-md text-light-on-surface">
                    Saved claims &amp; receipts folder
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface-variant truncate">
                    {settings.localFolderPath}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFolderDraft(settings.localFolderPath);
                  setEditingFolder((prev) => !prev);
                }}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low shrink-0"
              >
                <span>{editingFolder ? 'Cancel' : 'Change folder'}</span>
              </button>
            </div>

            {editingFolder && (
              <div className="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm border-t border-light-surface-container">
                <input
                  type="text"
                  value={folderDraft}
                  onChange={(e) => setFolderDraft(e.target.value)}
                  aria-label="Local PC folder path"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveFolder}
                  className="px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container"
                >
                  Save path
                </button>
              </div>
            )}

            <label className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-surface-container cursor-pointer">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Automatically save a local copy of every claim and visit report to this PC before sending to manager.
              </span>
              <input
                type="checkbox"
                checked={settings.autoSaveLocal}
                onChange={(e) => updateSettings({ autoSaveLocal: e.target.checked })}
                className="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0"
              />
            </label>
          </article>
        </section>

        {/* Direct Deposit / Reimbursement Account */}
        <section aria-labelledby="payout-heading" className="flex flex-col gap-gutter-md">
          <h2 id="payout-heading" className="font-headline text-headline-md text-light-on-surface">
            Reimbursement bank account
          </h2>
          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    account_balance
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="font-title text-title-md text-light-on-surface">
                      {settings.bankName}
                    </span>
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        check_circle
                      </span>
                      <span>Verified</span>
                    </span>
                  </div>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                    Account ending in •••• {settings.bankAccountMask} · ACH Direct Deposit
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBankNameDraft(settings.bankName);
                  setBankMaskDraft(settings.bankAccountMask);
                  setEditingBank((prev) => !prev);
                }}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low shrink-0"
              >
                <span>{editingBank ? 'Cancel' : 'Update account'}</span>
              </button>
            </div>

            {editingBank && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-surface-container">
                <input
                  type="text"
                  value={bankNameDraft}
                  onChange={(e) => setBankNameDraft(e.target.value)}
                  placeholder="Bank name"
                  aria-label="Bank name"
                  className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <div className="flex gap-gutter-sm">
                  <input
                    type="text"
                    maxLength={4}
                    value={bankMaskDraft}
                    onChange={(e) => setBankMaskDraft(e.target.value)}
                    placeholder="Last 4"
                    aria-label="Last 4 digits"
                    className="w-24 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveBank}
                    className="flex-1 px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </article>
        </section>

        {/* Notification Preferences */}
        <section aria-labelledby="notifications-heading" className="flex flex-col gap-gutter-md">
          <h2 id="notifications-heading" className="font-headline text-headline-md text-light-on-surface">
            Notifications
          </h2>
          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant divide-y divide-light-surface-container">
            <label className="p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface">Approval updates</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Email me when my manager approves or requests changes on a claim.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyApprovals}
                onChange={(e) => updateSettings({ notifyApprovals: e.target.checked })}
                className="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0"
              />
            </label>

            <label className="p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface">
                  Reimbursement payout
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Notify me when an ACH reimbursement transfer is initiated.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyPayouts}
                onChange={(e) => updateSettings({ notifyPayouts: e.target.checked })}
                className="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0"
              />
            </label>

            <label className="p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface">Draft reminders</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Send a weekly reminder for unsubmitted expense drafts.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyDrafts}
                onChange={(e) => updateSettings({ notifyDrafts: e.target.checked })}
                className="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0"
              />
            </label>
          </article>
        </section>

        {/* Sign Out Isolated at Bottom */}
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            {notice && (
              <p role="status" className="font-body text-body-md text-light-primary">
                {notice}
              </p>
            )}
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setNotice('Portal sample records restored to defaults.');
              }}
              className="px-gutter-md py-gutter-sm min-h-[40px] rounded text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm whitespace-nowrap"
            >
              Reset sample data
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
