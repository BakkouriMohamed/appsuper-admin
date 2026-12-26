import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { QrCode, qrShape } from "@/components/qr-code";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CARD_STATUS } from "@/config/cards";
import { requireOwner } from "@/lib/auth";
import { getCards } from "@/lib/data";
import { siteUrl } from "@/lib/env";
import { plural } from "@/lib/format";
import { DisableCardButton, GenerateCardsForm } from "./card-forms";

export const metadata: Metadata = { title: "Cartes" };

export default async function CardsPage() {
  const [{ business }, cards] = await Promise.all([requireOwner(), getCards()]);
  const unassigned = cards.filter((card) => card.status === "unassigned").length;

  const joinUrl = `${siteUrl()}/rejoindre/${business.slug}`;
  const qr = qrShape(joinUrl);
  const qrFile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qr.size} ${qr.size}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${qr.size}v${qr.size}H0z"/><path d="${qr.path}"/></svg>`;

  return (
    <>
      <PageHeader title="Cartes" />

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-2xl">Plaque du comptoir</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div className="grid gap-4">
            <p className="text-sm text-muted-foreground">
              Le client approche son téléphone, écrit son prénom et son numéro, et reçoit sa carte de
              fidélité. Une seule plaque suffit pour tous les clients.
            </p>
            <p className="rounded-lg bg-muted px-4 py-3 text-sm font-medium break-all">{joinUrl}</p>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={joinUrl} label="Copier le lien" />
              <Button asChild variant="outline">
                <a
                  href={`data:image/svg+xml,${encodeURIComponent(qrFile)}`}
                  download={`qr-${business.slug}.svg`}
                >
                  <Download aria-hidden /> Télécharger le QR code
                </a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Pour écrire la plaque : app NFC Tools › Écrire › Ajouter un enregistrement › URL, colle le lien,
              puis approche la plaque.
            </p>
          </div>
          <div className="grid w-56 justify-items-center gap-3 justify-self-center rounded-panel bg-primary px-6 py-5 text-center text-brand-cream">
            <p className="font-heading text-2xl leading-none text-balance">{business.name}</p>
            <QrCode value={joinUrl} label="QR code d'inscription" className="w-full" />
            <p className="text-sm">Approche ton téléphone</p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl leading-none">Cartes NFC individuelles</h2>
          <p className="mt-2 text-muted-foreground">
            Facultatif : une carte physique par client. {plural(cards.length, "carte")}, dont{" "}
            {plural(unassigned, "libre")}.
          </p>
        </div>
        {cards.length > 0 && (
          <Button asChild variant="outline">
            {/* Lien simple : c'est un fichier à télécharger, pas une page. */}
            <a href="/cartes/export" download>
              <Download aria-hidden /> Exporter les liens (CSV)
            </a>
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="grid gap-4">
          <GenerateCardsForm />
          <p className="text-sm text-muted-foreground">
            Écris ensuite chaque lien du fichier CSV sur une carte avec l&apos;app NFC Tools (Écrire › Ajouter
            un enregistrement › URL). N&apos;ouvre pas les liens avant de donner les cartes : la première
            ouverture crée un client.
          </p>
        </CardContent>
      </Card>

      {cards.length > 0 && (
        <div className="overflow-hidden rounded-panel bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Code</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cards.map((card) => {
                const status = CARD_STATUS[card.status as keyof typeof CARD_STATUS];
                return (
                  <TableRow key={card.code}>
                    <TableCell className="pl-4 font-medium">{card.code}</TableCell>
                    <TableCell>
                      <Badge className={status.className}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      {card.client && (
                        <Link href={`/clients/${card.client.id}`} className="underline underline-offset-4">
                          {card.client.display_name}
                        </Link>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {card.status !== "disabled" && <DisableCardButton code={card.code} />}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
