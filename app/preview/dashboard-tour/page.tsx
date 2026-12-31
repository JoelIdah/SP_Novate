import { notFound } from "next/navigation";

import { DashboardTourPreview } from "@/components/dashboard/DashboardTourPreview";

export default function DashboardTourPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DashboardTourPreview />;
}
