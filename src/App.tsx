import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './store/AppContext';
import { ScreenTimeGuard } from './components/ScreenTimeGuard';
import { HomePage } from './pages/HomePage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DrawHubPage } from './pages/DrawHubPage';
import { FollowDrawingPage } from './pages/FollowDrawingPage';
import { ColoringDraftPage, ColoringTemplatePage, EditDrawingPage } from './pages/ColoringPages';
import { FreeDrawingPage } from './pages/FreeDrawingPage';
import { ArtworkCompletePage } from './pages/ArtworkCompletePage';
import { GalleryPage } from './pages/GalleryPage';
import { PetsPage } from './pages/PetsPage';
import { PetCreatePage } from './pages/PetCreatePage';
import { PetRoomPage } from './pages/PetRoomPage';
import { HousePage } from './pages/HousePage';
import { AdventureMapPage } from './pages/AdventureMapPage';
import { AdventureWorldPage } from './pages/AdventureWorldPage';
import { StoryLibraryPage } from './pages/StoryLibraryPage';
import { StoryWizardPage } from './pages/StoryWizardPage';
import { StoryReaderPage } from './pages/StoryReaderPage';
import { ParentDashboardPage } from './pages/ParentDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const { meta } = useApp();
  const location = useLocation();
  const onWelcome = location.pathname === '/welcome';

  // 첫 실행이면 아이 프로필을 만드는 온보딩으로 안내한다.
  if (!meta.onboarded && !onWelcome) {
    return <Navigate to="/welcome" replace />;
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/welcome" element={<OnboardingPage />} />

        {/* 그림 그리기 */}
        <Route path="/draw" element={<DrawHubPage />} />
        <Route path="/draw/follow/:id" element={<FollowDrawingPage />} />
        <Route path="/draw/color/draft" element={<ColoringDraftPage />} />
        <Route path="/draw/color/:id" element={<ColoringTemplatePage />} />
        <Route path="/draw/free" element={<FreeDrawingPage />} />
        <Route path="/draw/edit/:id" element={<EditDrawingPage />} />
        <Route path="/draw/complete/:id" element={<ArtworkCompletePage />} />
        <Route path="/gallery" element={<GalleryPage />} />

        {/* 펫 키우기 & 집 */}
        <Route path="/pets" element={<PetsPage />} />
        <Route path="/pets/new/:drawingId" element={<PetCreatePage />} />
        <Route path="/pets/:petId" element={<PetRoomPage />} />
        <Route path="/house" element={<HousePage />} />

        {/* 모험 */}
        <Route path="/adventure" element={<AdventureMapPage />} />
        <Route path="/adventure/:worldId" element={<AdventureWorldPage />} />

        {/* 동화책 */}
        <Route path="/stories" element={<StoryLibraryPage />} />
        <Route path="/stories/new" element={<StoryWizardPage />} />
        <Route path="/stories/read/:id" element={<StoryReaderPage />} />

        {/* 부모님 메뉴 */}
        <Route path="/parent" element={<ParentDashboardPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {/* 부모님 메뉴에서는 이용 시간 안내가 화면을 가리지 않게 한다. */}
      {location.pathname !== '/parent' ? <ScreenTimeGuard /> : null}
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </HashRouter>
  );
}
