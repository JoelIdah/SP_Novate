import type { StatusTone } from "../ui/StatusIndicator";

export type ResourceTab = "manage" | "archive";
export type ResourceType = "Videos" | "Links" | "Docs.";
export type ResourceStatus = "Published" | "Draft";
export type CreateResourceType = "video" | "link" | "docs";
export type CreateResourceStatus = "draft" | "published";
export type ResourceDeliveryMethod = "upload" | "link";

export type CreateResourceForm = {
  title: string;
  deliveryMethod: ResourceDeliveryMethod;
  department: string;
  subject: string;
  description: string;
  linkUrl: string;
};

export const initialCreateResourceForm: CreateResourceForm = {
  title: "",
  deliveryMethod: "upload",
  department: "",
  subject: "",
  description: "",
  linkUrl: "",
};

export type ResourceRow = {
  publicId: string;
  title: string;
  type: ResourceType;
  department: string;
  subject: string;
  date: string;
  status: ResourceStatus;
  isArchived: boolean;
  archivedBy: string;
  description: string;
  linkUrl: string;
};

export type ResourceRecord = {
  public_id?: string;
  created_at?: string;
  date?: string;
  updated_at?: string;
  department: string;
  duration?: string;
  description?: string;
  is_archived?: boolean;
  link_url?: string;
  status?: CreateResourceStatus;
  archived_by?: string;
  subject: string;
  title: string;
  type: CreateResourceType;
};

export type ResourcesResponse = {
  code?: number;
  data?: {
    data?: ResourceRecord[];
    page?: number;
    page_size?: number;
    total?: number;
    total_pages?: number;
  };
  message?: string;
  status?: string;
};

export type ResourceCategory = {
  public_id: string;
  department: string;
  subjects: Array<{ category_id: number; subject: string }>;
};

export type CategoriesResponse = {
  data?: ResourceCategory[];
  message?: string;
};

export const displayType: Record<CreateResourceType, ResourceType> = {
  video: "Videos",
  link: "Links",
  docs: "Docs.",
};

export const displayStatus: Record<CreateResourceStatus, ResourceStatus> = {
  published: "Published",
  draft: "Draft",
};

export const statusTone: Record<ResourceStatus, StatusTone> = {
  Published: "success",
  Draft: "info",
};

export function formatResourceDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
}
