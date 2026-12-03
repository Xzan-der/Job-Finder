import React, { createContext, useContext, useEffect, useState } from "react";
import { JobApplication } from "@/app/types/application"; 
import { loadApplications, saveApplication } from "@/app/storage/application";

type ApplicationContextType = {
    applications: JobApplication[];
    loading: boolean;
    addApplication: (app: Omit<JobApplication, "id">) => Promise<void>;
    updateApplication: (id: string, app: Omit<JobApplication, "id">) => Promise<void>;
    deleteApplication: (id: string) => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationContextType | null>(null);

export function ApplicationsProvider({ children }: { children: React.ReactNode }) {
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadApplications().then((data) => {
            setApplications(data);
            setLoading(false);
        });
    }, []);

    const persist = async (next: JobApplication[]) => {
        setApplications(next);
        await saveApplication(next);
    };

    const addApplication = async (app: Omit<JobApplication, "id">) => {
        const newApp: JobApplication = { ...app, id: Date.now().toString() };
        await persist([...applications, newApp]);
    };
    const updateApplication = async (id: string, app: Omit<JobApplication, "id">) => 
        {
            const next = applications.map((a) => (a.id === id ? { ...app, id } : a));
            await persist(next);
        };

        const deleteApplication = async (id: string) => {
            const next = applications.filter((a) => a.id !== id);
            await persist(next);
        };

        return (
            <ApplicationsContext.Provider value={{ applications, loading, addApplication, updateApplication, deleteApplication }}>
                {children}
            </ApplicationsContext.Provider>
        )
}

export function useApplicationsContext() {
    const ctx = useContext(ApplicationsContext);
    if (!ctx) throw new Error("useApplications must be use inside ApplicationsProvider");
    return ctx;
}