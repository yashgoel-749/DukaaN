import { ArrowLeft, Store } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Pilot terms & privacy — DukaanSe",
  robots: { index: false, follow: false },
};

export default function Policies() {
  return (
    <main className="policies section-wrap">
      <Link className="brand" href="/">
        <span className="brand-icon">
          <Store size={22} />
        </span>
        Dukaan<span>Se</span>.
      </Link>
      <h1>Pilot terms & privacy</h1>
      <span className="policy-label">
        Development notice · not a launch-ready legal policy
      </span>
      <div className="inline-notice">
        This website is a request-collection MVP. It does not currently contact
        shops, buy goods, process payments, or arrange delivery. In demo mode,
        use fictional contact and address details only.
      </div>
      <h2>What you are submitting</h2>
      <p>
        A shop name or sample-shop selection, item names and quantities, your
        name, mobile number, address, optional notes, and acceptance of these
        pilot terms. Submitting is not a purchase contract, a delivery promise,
        or shop confirmation. Catalogue shops, photographs, item prices,
        distances, and delivery times are illustrative. Custom shops have not
        necessarily agreed to fulfil requests.
      </p>
      <h2>Prices and payment</h2>
      <p>
        Displayed fees and goods amounts are estimates. Unpriced items are
        clearly excluded from the known amount. The final goods, fees,
        substitutions, and availability would require your approval in a future
        fulfilment release. There is no payment or COD functionality now. Do not
        send money to a rider or shop on the basis of this demo.
      </p>
      <h2>Launch exclusions</h2>
      <p>
        Medicines, jewellery, alcohol, tobacco, weapons, illegal products,
        temperature-sensitive products, high-value goods, and oversized or
        unsafe items are not supported. Eligibility needs manual review; the
        text check in this prototype is not a compliance system.
      </p>
      <h2>Where information is stored</h2>
      <p>
        Local demo requests are stored as private JSON files on the computer
        running the application, outside the public website assets. Production
        mode requires a configured PostgreSQL database. This release does not
        share requests with merchants, riders, payment providers, or Google
        Maps. External illustrative photographs are loaded from Unsplash, which
        receives normal image-request information such as your IP address.
      </p>
      <h2>Browser cookie and private tracking</h2>
      <p>
        An essential, random HttpOnly browser cookie identifies your requests.
        Only a hash of its secret is stored with the request. The cookie lasts
        30 days; no advertising or analytics cookies are installed by this
        application. My requests shows records owned by that browser. Clearing
        or losing the cookie means losing access. There is no account recovery
        or cross-device login yet.
      </p>
      <p>
        Saved shops use browser storage, separate from your request cookie.
        Saving a shop stores only its sample catalogue ID in this browser and
        does not send it to the server. Clearing site data removes saved shops.
      </p>
      <h2>Deletion and retention</h2>
      <p>
        You can delete a saved request and its contact details through My
        requests while your browser still has access. This removes the
        application record; production database backups may retain it under the
        operator’s eventual backup policy. Demo files otherwise remain until the
        developer removes them. A production launch needs a documented retention
        schedule, data-rights contact, backup lifecycle, and operational
        deletion process.
      </p>
      <h2>Before a public launch</h2>
      <p>
        The operator must publish its legal identity and working
        grievance/support contact, final terms and refund rules, serviceable
        locations, merchant agreements, compliant payment arrangements, and an
        India-specific privacy policy reviewed against applicable law. None of
        these can be inferred from the working brand name.
      </p>
      <Link className="text-button" href="/">
        <ArrowLeft size={15} /> Back to your neighbourhood
      </Link>
    </main>
  );
}
