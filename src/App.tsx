import { Route, Routes, useLocation } from 'react-router-dom';
import PageEffects from './components/layout/PageEffects';
import SiteHeader from './components/layout/SiteHeader';
import SiteFooter from './components/layout/SiteFooter';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import OurWork from './pages/OurWork';
import PhotoStory from './pages/PhotoStory';
import StudioLogin from './pages/StudioLogin';
import StudioToolbar from './components/studio/StudioToolbar';
import StudioProvider from './components/studio/StudioProvider';
import Enquiry from './pages/Enquiry';

export default function App() {
  const { pathname } = useLocation();
  return (
    <StudioProvider>
      <div
        className={`public-workspace flex min-h-screen flex-col ${pathname === '/' ? 'is-home' : ''}`}
      >
        <SiteHeader />
        <StudioToolbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<OurWork />} />
          <Route path="/story/:slug" element={<PhotoStory />} />
          <Route path="/enquiry" element={<Enquiry />} />
          <Route path="/studio/login" element={<StudioLogin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <PageEffects />
        <SiteFooter />
      </div>
    </StudioProvider>
  );
}
