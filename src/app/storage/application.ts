import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobApplication } from "@/app/types/application";

const STORAGE_KEY = "jobApplications";

export async function loadApplications(): Promise<JobApplication[]> {
    try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : []; 
    } catch {
        return [];
    }
}

export async function saveApplication(apps: JobApplication[]): Promise<void> {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch (e) {
        console.warn("Error saving applications:", e);
    }
}