import './Landing.css'
import LandingFooter from '../components/layout/LandingFooter.jsx'
import LandingHeader from '../components/layout/LandingHeader.jsx'
import ClosingSection from './sections/ClosingSection.jsx'
import ExploreSection from './sections/ExploreSection.jsx'
import HeroSection from './sections/HeroSection.jsx'
import ImportSection from './sections/ImportSection.jsx'
import JournalPreviewSection from './sections/JournalPreviewSection.jsx'
export default function LandingPage() {
  return (
    <div className="site-shell">
      <LandingHeader />
      <main>
        <HeroSection />
        <JournalPreviewSection />
        <ExploreSection />
        <ImportSection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </div>
  )
}
