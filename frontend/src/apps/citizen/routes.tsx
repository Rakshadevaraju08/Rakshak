import { Route, Routes } from 'react-router-dom';
import { CitizenLayout } from './CitizenLayout';
import { HelpPage } from './pages/HelpPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SosHomePage } from './pages/SosHomePage';
import { TrackDetailPage } from './pages/TrackDetailPage';
import { TrackLookupPage } from './pages/TrackLookupPage';

export default function CitizenRoutes() {
  return (
    <Routes>
      <Route element={<CitizenLayout />}>
        <Route index element={<SosHomePage />} />
        <Route path="track" element={<TrackLookupPage />} />
        <Route path="track/:ref" element={<TrackDetailPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
