/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ApprovalsQueueView } from './components/ApprovalsQueueView';
import { ClaimDetailView } from './components/ClaimDetailView';
import { MyClaimsView } from './components/MyClaimsView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { SignInView } from './components/SignInView';
import { SubmitClaimView } from './components/SubmitClaimView';
import { VisitReportsView } from './components/VisitReportsView';
import { PortalProvider, usePortal } from './context/PortalContext';

function PortalRouter() {
  const { screen, signedIn } = usePortal();

  if (!signedIn || screen === 'sign-in') {
    return <SignInView />;
  }

  switch (screen) {
    case 'my-claims':
      return <MyClaimsView />;
    case 'claim-detail':
      return <ClaimDetailView />;
    case 'submit-claim':
      return <SubmitClaimView />;
    case 'visit-reports':
      return <VisitReportsView />;
    case 'approvals':
      return <ApprovalsQueueView />;
    case 'profile':
      return <ProfileSettingsView />;
    default:
      return <MyClaimsView />;
  }
}

export default function App() {
  return (
    <PortalProvider>
      <PortalRouter />
    </PortalProvider>
  );
}
