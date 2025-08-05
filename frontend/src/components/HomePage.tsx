// src/components/HomePage.tsx
import AppBar from './AppBar'
import HeroSection from './HeroSection'
import FeaturesSection from './FeaturesSection'
import CtaSection from './CtaSection'
import Footer from './Footer'

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen">
      <div className="background-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
        <div className="orb orb-4"></div>
      </div>
      
      <div className="relative z-10">
        <AppBar />
        <HeroSection />
        <FeaturesSection />
        <CtaSection />
        <Footer />
      </div>
    </div>
  )
}

export default HomePage
