import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const dynamic = "force-dynamic"; // staff can edit it in Admin → Content → Pages
export const generateMetadata = () => legalMetadata("privacy", "What I Love Decants collects when you order, sign up or write a review, why, who sees it, and how to have it changed or deleted.");

export default function PrivacyPage() {
  return <LegalPage page="privacy" />;
}
