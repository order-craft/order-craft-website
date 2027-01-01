import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Features from "./pages/Features.jsx";
import Pricing from "./pages/Pricing.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Account from "./pages/Account.jsx";
import NotFound from "./pages/NotFound.jsx";

const pages = { home: Home, features: Features, pricing: Pricing, about: About, contact: Contact, account: Account, notFound: NotFound };

export default function App({ page, lang, t }) {
  const Page = pages[page];
  return (
    <Layout page={page} lang={lang} t={t}>
      <Page lang={lang} t={t} />
    </Layout>
  );
}
