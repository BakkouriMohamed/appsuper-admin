import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CARD_STATUS } from "@/config/cards";
import { requireOwner } from "@/lib/auth";
import { getCards } from "@/lib/data";
import { plural } from "@/lib/format";
import { DisableCardButton, GenerateCardsForm } from "./card-forms";

export const metadata: Metadata = { title: "Cartes" };

export default async function CardsPage() {
  const [, cards] = await Promise.all([requireOwner(), getCards()]);
  const unassigned = cards.filter((card) => card.status === "unassigned").length;

  return (
    <>
      <PageHeader
        title="Cartes NFC"
        description={`${plural(cards.length, "carte")}, dont ${plural(unassigned, "libre")}`}
      >
        {cards.length > 0 && (
          <Button asChild variant="outline">
            {/* Lien simple : c'est un fichier à télécharger, pas une page. */}
            <a href="/cartes/export" download>
              <Download aria-hidden /> Exporter les liens (CSV)
            </a>
          </Button>
        )}
      </PageHeader>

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
        <div className="overflow-hidden rounded-xl border bg-card">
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
