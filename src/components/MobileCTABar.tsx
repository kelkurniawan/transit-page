import QuoteLink from "./QuoteLink";

/** CTA permanen di bawah layar mobile. Disembunyikan di atas 768px lewat CSS. */
export default function MobileCTABar() {
  return (
    <div className="mobile-cta-bar">
      <QuoteLink prefill="mobileBar" className="btn btn-primary" />
    </div>
  );
}
