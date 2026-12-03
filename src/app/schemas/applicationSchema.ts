import { z } from "zod";

function getToday(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export const applicationSchema = z.object({
    company: z.string().min(1, "Company name is required").max(100, "Company name is too long"),
    jobTitle: z.string().min(1, "Job title is required").max(100, "Job title is too long"),
    location: z.string().min(1, "Location is required").max(100, "Location is too long"),
    dateApplied: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date applied must be in YYYY-MM-DD format"),
    status: z.enum(["Applied", "Interview", "Offer", "Rejected"], {message: "Please select a status"}),
    salaryMin: z.string().regex(/^\d+$/, "Minimum salary must be a number"),
    salaryMax: z.string().regex(/^\d+$/, "Maximum salary must be a number"),
    interviewDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD or leave it blank").optional().or(z.literal("")),
    offerAmount: z.string().regex(/^\d*$/, "Numbers only, no $ or commas"),
    contectEmail: z.string().email("Enter a valid email address").or(z.literal("")),
    notes: z.string().max(500, "Notes must be 500 characters or less"),
})
// 1. Date applied cannot be in the future
.refine((data) => data.dateApplied <= getToday(), {
    message: "Date applied cannot be in the future",
    path: ["dateApplied"],
})
// 2. If salaryMin and salaryMax are both provided, salaryMax must be greater than or equal to salaryMin
.refine((data) => {if (data.salaryMin === "" || data.salaryMax === "") return true; return Number(data.salaryMax) >= Number(data.salaryMin)}, {
    message: "Maximum salary must be at least the minimum",
    path: ["salaryMax"]
})
// 3. If status is "Interview", interviewDate must be provided
.refine((data) => data.status !== "Interview" || data.interviewDate !== "", {
    message: "Enter the interview date",
    path: ["interviewDate"],
})
// 4. If status is "Offer", offerAmount must be provided and be a valid number
.refine((data) => {
    if (data.interviewDate === undefined || data.interviewDate === "") return true;
    return data.interviewDate >= data.dateApplied;
}, {
    message: "Interview date cannot be before the date applied",
    path: ["interviewDate"],
})
// 5. If status is "Offer", offerAmount must be provided and be a valid number
.refine((data) => {
    if(data.status !== "Offer") return true;
    return data.offerAmount !== "" && /^\d+$/.test(data.offerAmount);}, {
        message: "Enter a valid offer amount (whole number)",
        path: ["offerAmount"],
})
.refine((data) => data.status === "Offer" || data.offerAmount === "", {
    message: "Clear the offer amount unless status is Offer",
    path: ["offerAmount"],
});

export type AppliecationFormData = z.infer<typeof applicationSchema>;