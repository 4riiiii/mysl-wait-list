import ErrorBoundary from "./components/ErrorBoundary";
import GrainOverlay from "./components/GrainOverlay";
import AmbientGlow from "./components/AmbientGlow";
import Navbar from "./components/Navbar";
import BrainScene from "./components/BrainScene";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";

export default function App() {
  return (
    <ErrorBoundary>
      <GrainOverlay />
      <AmbientGlow />
      <Navbar />
      <main className="relative z-10 min-h-screen">
        <section className="flex flex-col items-center justify-center pt-20">
          <BrainScene />
          <HeroSection />
        </section>
      </main>
      <Footer />
    </ErrorBoundary>
  );
}