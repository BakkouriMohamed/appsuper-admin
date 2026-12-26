import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireStaff } from "@/lib/auth";
import { CardScanner } from "./card-scanner";

export const metadata: Metadata = { title: "Scanner" };

export default async function ScannerPage() {
  await requireStaff();
  return (
    <>
      <PageHeader
        title="Scanner une carte"
        description="Vise le QR code du client : le café s'ajoute tout seul."
      />
      <CardScanner />
    </>
  );
}
