export type InquiryStatus = "New" | "Contacted" | "Scheduled";

export interface InquiryDTO {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  propertyId: string | null;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}
