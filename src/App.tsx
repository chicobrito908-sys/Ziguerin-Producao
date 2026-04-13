/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { WorkplaceProvider } from './contexts/WorkplaceContext';
import AppContent from './AppContent';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkplaceProvider>
          <AppContent />
        </WorkplaceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
