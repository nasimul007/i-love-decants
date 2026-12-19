import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const dynamic = "force-dynamic"; // staff can edit it in Admin → Content → Pages
export const generateMetadata = () => legalMetadata("terms", "The terms for ordering from I Love Decants: products, prices, cash on delivery, delivery, returns, discount codes, accounts and reviews.");

export default function TermsPage() {
  return <LegalPage page="terms" />;
}
