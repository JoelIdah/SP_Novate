"use client";

import { DashboardWalkthrough, type DashboardWalkthroughStep } from "../dashboard/StudentDashboardTour";
import { completeTutorTour } from "../dashboard/tutorTourStorage";

const steps: readonly DashboardWalkthroughStep[] = [
  {
    target: "tutor-subjects",
    title: "Set up your subjects",
    description: "Choose the subjects you teach so students can find your tutor profile.",
  },
  {
    target: "tutor-bookings",
    title: "Manage booking requests",
    description: "New requests appear here. Open a request to review its details and respond.",
  },
  {
    target: "tutor-messages",
    title: "Keep conversations together",
    description: "Messages from students appear here whenever they get in touch.",
  },
  {
    target: "tutor-resources",
    title: "Find tutor resources",
    description: "Watch the SPnovate introduction here. You can create your own learning resources from Quick actions above.",
  },
];

export function TutorDashboardTour({ publicId, onClose }: { publicId: string; onClose: () => void }) {
  return <DashboardWalkthrough label="Tutor dashboard walkthrough" onComplete={() => { completeTutorTour(publicId); onClose(); }} steps={steps} />;
}
