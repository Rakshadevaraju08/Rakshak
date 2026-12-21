import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const CitizenRoutes = lazy(() => import('./apps/citizen/routes'));
const OperatorRoutes = lazy(() => import('./apps/operator/routes'));
const SupervisorRoutes = lazy(() => import('./apps/supervisor/routes'));
const RescueRoutes = lazy(() => import('./apps/rescue/routes'));

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-6">Loading...</div>}>
        <Routes>
          <Route path="/*" element={<CitizenRoutes />} />
          <Route path="/operator/*" element={<OperatorRoutes />} />
          <Route path="/supervisor/*" element={<SupervisorRoutes />} />
          <Route path="/rescue/*" element={<RescueRoutes />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
