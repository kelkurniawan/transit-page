import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Footer from "./Footer";
import Navbar from "./Navbar";
import QuoteForm from "./QuoteForm";

export default async function QuotePageView() {
  return (
    <>
      <Navbar />
      <main className="quote-page">
        {/* Teks formulir tidak ikut di layout, supaya halaman lain tidak memuatnya. */}
        <NextIntlClientProvider messages={await getMessages()}>
          <QuoteForm />
        </NextIntlClientProvider>
      </main>
      <Footer cta={false} />
    </>
  );
}
