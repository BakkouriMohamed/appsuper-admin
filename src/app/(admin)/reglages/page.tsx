import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AddStaffForm, RemoveStaffButton, SettingsForm } from "./settings-forms";

export const metadata: Metadata = { title: "Réglages" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const [{ business, userId }, { data: team, error }] = await Promise.all([
    requireOwner(),
    supabase.from("staff").select("user_id, email, role").order("created_at"),
  ]);
  if (error) throw error;

  return (
    <>
      <PageHeader title="Réglages" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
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
      </div>
    </>
  );
}
