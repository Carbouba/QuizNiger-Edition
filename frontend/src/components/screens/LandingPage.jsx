import HeroSection from '../landing/HeroSection.jsx';
import RibbonSection from '../landing/RibbonSection.jsx';
import FeaturesSection from '../landing/FeaturesSection.jsx';
import CategoriesSection from '../landing/CategoriesSection.jsx';
import CharactersSection from '../landing/CharactersSection.jsx';
import HowToPlaySection from '../landing/HowToPlaySection.jsx';
import CommunitySection from '../landing/CommunitySection.jsx';
import CtaBannerSection from '../landing/CtaBannerSection.jsx';
import FooterSection from '../landing/FooterSection.jsx';

export default function LandingPage({ onPlayClick }) {
    return (
        <div className="w-full min-h-screen bg-white text-slate-900 flex flex-col">
            <HeroSection onPlayClick={onPlayClick} />
            <RibbonSection />
            <FeaturesSection />
            <CategoriesSection />
            {/*<CharactersSection />*/}
            <HowToPlaySection />
            <CommunitySection />
            <CtaBannerSection />
            <FooterSection />
        </div>
    );
}
