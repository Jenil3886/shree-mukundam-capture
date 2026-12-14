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
import ConceptPreview from './pages/ConceptPreview';
import About from './pages/About';

if (import.meta.env.DEV) {
  void import('./pages/concept-previews.css');
}

export default function App() {
  const { pathname } = useLocation();
  const isConceptPreview = import.meta.env.DEV && pathname.startsWith('/__concepts/');
  return (
    <StudioProvider>
      <div
        className={`public-workspace flex min-h-screen flex-col ${pathname === '/' ? 'is-home' : ''} ${isConceptPreview ? 'is-concept-preview' : ''}`}
      >
        {!isConceptPreview && <SiteHeader />}
        {!isConceptPreview && <StudioToolbar />}
        <Routes>
          <Route path="/" element={<Home />} />
          {import.meta.env.DEV && (
            <Route path="/__concepts/:conceptId" element={<ConceptPreview />} />
          )}
          <Route path="/work" element={<OurWork />} />
          <Route path="/stories" element={<OurWork />} />
          <Route path="/about" element={<About />} />
          <Route path="/story/:slug" element={<PhotoStory />} />
          <Route path="/enquiry" element={<Enquiry />} />
          <Route path="/studio/login" element={<StudioLogin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {!isConceptPreview && <PageEffects />}
        {!isConceptPreview && <SiteFooter />}
      </div>
    </StudioProvider>
  );
}
