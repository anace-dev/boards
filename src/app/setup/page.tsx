import { redirect } from "next/navigation";
import { getSetupStatus } from "@/lib/setup";
import { SetupWizardClient } from "./SetupWizardClient";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const status = await getSetupStatus();

  if (!status.needsSetup) {
    redirect("/login");
  }

  return <SetupWizardClient />;
}
