import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const CitizenRoutes = lazy(() => import('./apps/citizen/routes'));
const OperatorRoutes = lazy(() => import('./apps/operator/routes'));
const SupervisorRoutes = lazy(() => import('./apps/supervisor/routes'));
const RescueRoutes = lazy(() => import('./apps/rescue/routes'));
const StyleguidePage = lazy(() => import('./shared/ui/StyleguidePage'));

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-6 text-rk-text">Loading...</div>}>
        <Routes>
          <Route path="/*" element={<CitizenRoutes />} />
          <Route path="/operator/*" element={<OperatorRoutes />} />
          <Route path="/supervisor/*" element={<SupervisorRoutes />} />
          <Route path="/rescue/*" element={<RescueRoutes />} />
          {import.meta.env.DEV && (
            <Route path="/styleguide" element={<StyleguidePage />} />
          )}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
