import React, { useMemo, useRef, useState } from 'react';
import { formatCurrency, usePortal } from '../context/PortalContext';
import { LineItem } from '../types';
import { ManeLogo } from './ManeLogo';

const DEFAULT_LINE_ITEMS: LineItem[] = [
  {
    id: 'new-li-1',
    merchant: 'Linux Foundation',
    description: 'Conference registration',
    date: '2026-11-18',
    amount: 650.0,
    receiptName: 'kubecon-pass-inv8841.pdf',
    receiptSize: '412 KB',
    withinPolicy: true,
    policyNote: 'Full-access engineering pass',
  },
  {
    id: 'new-li-2',
    merchant: 'Delta Air Lines',
    description: 'Airfare',
    date: '2026-11-16',
    amount: 418.4,
    receiptName: 'delta-e-ticket-9921.pdf',
    receiptSize: '285 KB',
    withinPolicy: true,
    policyNote: 'SFO → SLC round trip',
  },
  {
    id: 'new-li-3',
    merchant: 'Grand America Hotel',
    description: 'Lodging (2 nights)',
    date: '2026-11-18',
    amount: 384.0,
    withinPolicy: false,
    policyNote: 'Required for lodging over $75',
  },
];

export function SubmitClaimView() {
  const { claims, editingClaimId, activePersona, navigate, saveClaim } = usePortal();

  const existingClaim = useMemo(
    () => (editingClaimId ? claims.find((c) => c.id === editingClaimId) : undefined),
    [claims, editingClaimId],
  );

  const [draftId] = useState<string>(
    existingClaim?.id || `CLM-2026-0${420 + claims.length}`,
  );
  const [title, setTitle] = useState<string>(
    existingClaim?.title || 'KubeCon North America 2026',
  );
  const [category, setCategory] = useState<string>(
    existingClaim?.category || 'Conference & Training',
  );
  const [costCenter, setCostCenter] = useState<string>(
    existingClaim?.costCenter === 'ENG-410'
      ? 'ENG-410 · Cloud Security'
      : existingClaim?.costCenter === 'LND-100'
      ? 'LND-100 · Learning Budget'
      : 'ENG-402 · Core Platform',
  );
  const [purpose, setPurpose] = useState<string>(
    existingClaim?.purpose ||
      'Attending cloud-native security track and architecture workshops in Salt Lake City.',
  );
  const [lineItems, setLineItems] = useState<LineItem[]>(
    existingClaim ? existingClaim.lineItems : DEFAULT_LINE_ITEMS,
  );
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(2);
  const [isDragging, setIsDragging] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const detailsSectionRef = useRef<HTMLElement | null>(null);
  const itemsSectionRef = useRef<HTMLElement | null>(null);
  const reviewSectionRef = useRef<HTMLElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3200);
  };

  const totalAmount = lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const handleStepClick = (step: 1 | 2 | 3) => {
    setActiveStep(step);
    const target =
      step === 1
        ? detailsSectionRef.current
        : step === 2
        ? itemsSectionRef.current
        : reviewSectionRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateLineItem = (id: string, patch: Partial<LineItem>) => {
    setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeLineItem = (id: string) => {
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addEmptyLineItem = () => {
    const newItem: LineItem = {
      id: `li-${Date.now()}`,
      merchant: '',
      description: 'Expense item',
      date: '2026-11-19',
      amount: 0,
      withinPolicy: false,
      policyNote: 'PDF, JPG, or PNG',
    };
    setLineItems((prev) => [...prev, newItem]);
  };

  const attachReceiptToItem = (id: string, file?: File) => {
    const fileName = file ? file.name : 'grand-america-folio.pdf';
    const fileSize = file ? `${Math.max(12, Math.round(file.size / 1024))} KB` : '198 KB';
    updateLineItem(id, {
      receiptName: fileName,
      receiptSize: fileSize,
      withinPolicy: true,
      policyNote: 'Receipt verified',
    });
    showToast('Receipt attached and verified');
  };

  const handleDroppedOrPickedFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const created: LineItem[] = Array.from(files).map((file, idx) => {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      const label = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      return {
        id: `li-file-${Date.now()}-${idx}`,
        merchant: label || 'Uploaded Receipt',
        description: 'Extracted from receipt',
        date: '2026-12-05',
        amount: 85.0,
        receiptName: file.name,
        receiptSize: `${Math.max(14, Math.round(file.size / 1024))} KB`,
        withinPolicy: true,
        policyNote: 'Auto-extracted from upload',
      };
    });
    setLineItems((prev) => [...prev, ...created]);
    showToast(`Added ${created.length} line ${created.length === 1 ? 'item' : 'items'} from receipt`);
  };

  const handleSaveToPc = () => {
    const saved = saveClaim({
      id: existingClaim?.id || draftId,
      title,
      category,
      costCenter,
      purpose,
      lineItems,
      status: 'draft',
    });

    try {
      const summary = {
        claimId: saved.id,
        title: saved.title,
        category: saved.category,
        costCenter: saved.costCenter,
        purpose: saved.purpose,
        total: totalAmount,
        lineItems: saved.lineItems,
        savedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${saved.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore browser download restriction
    }

    showToast(`Saved to PC (ManeIndia-Expenses\\${saved.id})`);
  };

  const handleSubmitClaim = () => {
    const submitted = saveClaim({
      id: existingClaim?.id || draftId,
      title,
      category,
      costCenter,
      purpose,
      lineItems,
      status: 'pending',
    });
    showToast(`Claim submitted for ${formatCurrency(totalAmount)} — routed to ${activePersona.managerName}`);
    window.setTimeout(() => {
      navigate('claim-detail', { claimId: submitted.id });
    }, 650);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Minimal Task Flow Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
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
            <span className="h-4 w-px bg-light-outline-variant" aria-hidden="true" />
            <div className="flex items-center gap-gutter-sm">
              <ManeLogo size="sm" />
              <span className="font-title text-title-md text-light-on-surface whitespace-nowrap">
                Mane India
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <div className="hidden sm:flex items-center gap-gutter-sm text-light-on-surface-variant">
              <span className="font-label text-label-sm">Draft ID</span>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                {draftId}
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm pl-gutter-md border-l border-light-outline-variant">
              <div className="w-8 h-8 rounded-full bg-light-surface-variant text-light-on-surface flex items-center justify-center">
                <span className="font-label text-label-sm">{activePersona.initials}</span>
              </div>
              <div className="hidden md:flex flex-col">
                <span className="font-label text-label-lg text-light-on-surface whitespace-nowrap">
                  {activePersona.name}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  {activePersona.employeeCode}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Centered Editorial Single-Column Stepper */}
      <main className="flex-1 w-full max-w-[780px] mx-auto px-gutter-lg py-section pb-36 flex flex-col gap-gutter-xl">
        {/* Page Title & Progress Stepper */}
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Submit a new expense claim
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Attach your receipts and itemize each expense. Policy checks run automatically before your claim routes for approval.
            </p>
          </div>

          {/* 3-Step Progress Stepper */}
          <nav
            aria-label="Claim submission steps"
            className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm p-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              type="button"
              onClick={() => handleStepClick(1)}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm text-left transition-colors ${
                activeStep === 1
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
                  activeStep === 1
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  check
                </span>
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">1. Claim details</span>
            </button>

            <button
              type="button"
              onClick={() => handleStepClick(2)}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm text-left transition-colors ${
                activeStep === 2
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-label-sm tabular-nums shrink-0 ${
                  activeStep === 2
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-light-surface-container-high text-light-on-surface-variant'
                }`}
              >
                2
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">2. Line items</span>
            </button>

            <button
              type="button"
              onClick={() => handleStepClick(3)}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm text-left transition-colors ${
                activeStep === 3
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-lowest'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-label-sm tabular-nums shrink-0 ${
                  activeStep === 3
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-light-surface-container-high text-light-on-surface-variant'
                }`}
              >
                3
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">3. Review &amp; submit</span>
            </button>
          </nav>
        </section>

        {/* Step 1: Claim Details Card */}
        <section ref={detailsSectionRef} aria-labelledby="claim-details-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 id="claim-details-heading" className="font-headline text-headline-md text-light-on-surface">
              Claim details
            </h2>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                check_circle
              </span>
              <span>Cost center verified</span>
            </span>
          </div>

          <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-light-on-surface">Claim title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. KubeCon North America 2026"
                aria-describedby="claim-title-hint"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <span id="claim-title-hint" className="font-label text-label-sm text-light-on-surface-variant">
                Include event or trip name for faster approval
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Expense category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option>Conference &amp; Training</option>
                <option>Client Travel &amp; Lodging</option>
                <option>Team Meals &amp; Hospitality</option>
                <option>Software &amp; Equipment</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Cost center</span>
              <select
                value={costCenter}
                onChange={(e) => setCostCenter(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option>ENG-402 · Core Platform</option>
                <option>ENG-410 · Cloud Security</option>
                <option>LND-100 · Learning Budget</option>
                <option>SLS-210 · West Enterprise</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-light-on-surface">Business purpose</span>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Brief summary of business reason"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>
          </article>
        </section>

        {/* Step 2: Inline Receipt Dropzone & Line Items */}
        <section ref={itemsSectionRef} aria-labelledby="receipt-dropzone-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 id="receipt-dropzone-heading" className="font-headline text-headline-md text-light-on-surface">
              Receipts &amp; line items
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant">Items</span>
              <span
                role="status"
                className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface font-mono text-label-sm tabular-nums"
              >
                {lineItems.length}
              </span>
            </div>
          </div>

          {/* Inline Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleDroppedOrPickedFiles(e.dataTransfer.files);
            }}
            className={`rounded border border-dashed p-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md transition-colors duration-120 ease-state-change ${
              isDragging
                ? 'border-light-primary bg-light-surface-variant'
                : 'border-light-outline bg-light-surface-container-low hover:bg-light-surface-container'
            }`}
          >
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  upload_file
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-title-md text-light-on-surface">
                  Drop receipts here to auto-create line items
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  PDF, JPG, or PNG up to 10 MB per file. Merchant, date, and total are extracted automatically.
                </p>
              </div>
            </div>
            <label className="shrink-0 cursor-pointer">
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={(e) => {
                  handleDroppedOrPickedFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <span className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  attach_file
                </span>
                <span>Browse files</span>
              </span>
            </label>
          </div>

          {/* Itemized Expense Rows */}
          <div className="flex flex-col gap-gutter-md">
            {lineItems.map((item) => {
              const dateLabel = item.date.includes('-')
                ? new Date(item.date + 'T12:00:00').toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : item.date;

              return (
                <article
                  key={item.id}
                  className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {item.merchant || 'New expense item'}
                        </h3>
                        {item.receiptName ? (
                          <span
                            role="status"
                            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              check_circle
                            </span>
                            <span>Within policy</span>
                          </span>
                        ) : (
                          <span
                            role="status"
                            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm"
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              info
                            </span>
                            <span>Receipt required</span>
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {item.merchant ? `${item.description} · ${dateLabel}` : 'Enter merchant and amount'}
                      </p>
                    </div>

                    <div className="flex items-center gap-gutter-sm shrink-0">
                      <span className="font-mono text-mono-lg tabular-nums text-light-on-surface">
                        {formatCurrency(item.amount)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${item.merchant || 'line item'}`}
                        onClick={() => removeLineItem(item.id)}
                        className="inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant transition-colors duration-120 ease-state-change hover:bg-light-surface-container hover:text-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Merchant</span>
                      <input
                        type="text"
                        value={item.merchant}
                        placeholder="e.g. Uber"
                        onChange={(e) => updateLineItem(item.id, { merchant: e.target.value })}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Date</span>
                      <input
                        type="date"
                        value={item.date}
                        onChange={(e) => updateLineItem(item.id, { date: e.target.value })}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Amount (USD)
                      </span>
                      <div className="relative flex items-center">
                        <span
                          aria-hidden="true"
                          className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                        >
                          attach_money
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.amount}
                          onChange={(e) =>
                            updateLineItem(item.id, {
                              amount: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </div>
                    </label>
                  </div>

                  <footer className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-surface-container">
                    {item.receiptName ? (
                      <>
                        <div className="flex items-center gap-gutter-sm text-light-on-surface-variant min-w-0">
                          <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0" aria-hidden="true">
                            description
                          </span>
                          <span className="font-body text-body-md text-light-on-surface truncate">
                            {item.receiptName}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                            ({item.receiptSize || '198 KB'})
                          </span>
                        </div>
                        <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                          {item.policyNote || 'Receipt verified'}
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-gutter-md">
                          <button
                            type="button"
                            onClick={() => attachReceiptToItem(item.id)}
                            className="inline-flex items-center gap-gutter-xs text-light-primary font-label text-label-lg hover:underline"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              add_photo_alternate
                            </span>
                            <span>
                              {item.merchant.includes('Hotel') ? 'Attach folio receipt' : 'Attach receipt'}
                            </span>
                          </button>
                          <label className="cursor-pointer font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline">
                            <input
                              type="file"
                              className="sr-only"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) attachReceiptToItem(item.id, file);
                                e.target.value = '';
                              }}
                            />
                            Upload file
                          </label>
                        </div>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {item.policyNote || 'PDF, JPG, or PNG'}
                        </span>
                      </>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>

          {/* Add Line Item Button */}
          <div>
            <button
              type="button"
              onClick={addEmptyLineItem}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg transition-colors duration-120 ease-state-change hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add line item</span>
            </button>
          </div>
        </section>

        {/* Step 3: Approval Routing Tonal Card */}
        <section ref={reviewSectionRef}>
          <article className="rounded bg-light-surface-container-low p-gutter-lg flex items-start gap-gutter-md">
            <span className="material-symbols-outlined text-[22px] text-light-primary shrink-0 mt-0.5" aria-hidden="true">
              verified_user
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">Approval routing</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Claims under $2,000 for {category} route directly to {activePersona.managerName} (Engineering Manager). Reimbursement arrives in your next payroll cycle after approval.
              </p>
            </div>
          </article>
        </section>
      </main>

      {/* Toast Feedback Banner */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 rounded bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center gap-gutter-sm border border-light-outline shadow-sm"
        >
          <span className="material-symbols-outlined text-[20px] text-light-inverse-primary" aria-hidden="true">
            check_circle
          </span>
          <span className="font-body text-body-md whitespace-nowrap">{toastMsg}</span>
        </div>
      )}

      {/* Sticky Bottom Reimbursement & Submit Bar */}
      <footer className="sticky bottom-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-[780px] mx-auto px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Total reimbursement
              </span>
              <span className="font-mono text-mono-lg tabular-nums text-light-on-surface">
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {lineItems.length} {lineItems.length === 1 ? 'line item' : 'line items'}
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleSaveToPc}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Save to PC</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitClaim}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Send to manager ({formatCurrency(totalAmount)})</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
