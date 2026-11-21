import { MapPin } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <MapPin size={40} />
      <h1>A little off the neighbourhood map.</h1>
      <p>
        We couldn’t find this page. Your favourite local shops are just a click
        away.
      </p>
      <Link className="primary-button" href="/">
        Back to DukaanSe
      </Link>
    </main>
  );
}
