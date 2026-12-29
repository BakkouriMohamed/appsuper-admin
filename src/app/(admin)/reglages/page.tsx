import type { Metadata } from "next";
import { LoyaltyCard } from "@/components/loyalty-card";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CARD_DESIGNS, CARD_PAGE_BACKGROUND, toCardDesign } from "@/config/card-designs";
import { requireStaff } from "@/lib/auth";
import { getSuggestions } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { AddStaffForm, BirthdayForm, RemoveStaffButton, SettingsForm } from "./settings-forms";
import { CardDesignForm } from "./card-design-form";
import { SuggestionsForm } from "./suggestions-form";

export const metadata: Metadata = { title: "Réglages" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const [{ business, userId, isOwner }, { data: team, error }, suggestions] = await Promise.all([
    requireStaff(),
    supabase.from("staff").select("user_id, email, role").order("created_at"),
    getSuggestions(),
  ]);
  if (error) throw error;

  return (
    <>
      <PageHeader title="Réglages" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {isOwner && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-2xl">Café et récompense</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SettingsForm business={business} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-2xl">Offre d&apos;anniversaire</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BirthdayForm business={business} />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  <h2 className="text-2xl">Carte de fidélité</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDesignForm
                  current={toCardDesign(business.card_design)}
                  options={CARD_DESIGNS.map(({ id, name }) => ({
                    id,
                    name,
                    background: CARD_PAGE_BACKGROUND[id],
                    preview: (
                      <LoyaltyCard
                        design={id}
                        preview
                        card={{
                          cafe: business.name,
                          client: "Salma",
                          code: `${business.card_prefix}-0001`,
                          stamps: Math.floor(business.stamps_required * 0.65),
                          required: business.stamps_required,
                          reward: business.reward_label,
                        }}
                      />
                    ),
                  }))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-2xl">Équipe</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <ul className="divide-y">
                  {team.map((member) => (
                    <li key={member.user_id} className="flex min-h-14 items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{member.email}</p>
                        <p className="text-sm text-muted-foreground">
                          {member.role === "owner" ? "Gérant" : "Équipe"}
                        </p>
                      </div>
                      {member.user_id !== userId && (
                        <RemoveStaffButton userId={member.user_id} email={member.email} />
                      )}
                    </li>
                  ))}
                </ul>
                <AddStaffForm />
              </CardContent>
            </Card>
          </>
        )}
        <Card className={isOwner ? "lg:col-span-2" : undefined}>
          <CardHeader>
            <CardTitle>
              <h2 className="text-2xl">Suggestions de messages</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SuggestionsForm suggestions={suggestions} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
