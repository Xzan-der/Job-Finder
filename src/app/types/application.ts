export type Status = "Applied" | "Interview" | "Offer" | "Rejected";

export type JobApplication = {
    id: string;
    company: string;
    jobTitle: string;
    location: string;
    dateApplied: string; //YYYY-MM-DD
    status: Status;
    salaryMin: string;
    salaryMax: string;
    interviewDate: string; //YYYY-MM-DD
    offerAmount: string;
    contactEmail: string;
    notes: string;
};

export const STATUSES: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

export const STATUS_COLORS: Record<Status, string> = {
    Applied: "#3B82F6",
    Interview: "#F59E0B",
    Offer: "#10B981",
    Rejected: "#EF4444",
};