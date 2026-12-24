import Footer from "./Footer";
import MobileCTABar from "./MobileCTABar";
import Navbar from "./Navbar";
import Track from "./Track";

export default function TrackPageView() {
  return (
    <>
      <Navbar />
      <main className="track-page">
        <Track heading="h1" />
      </main>
      <Footer />
      <MobileCTABar />
    </>
  );
}
