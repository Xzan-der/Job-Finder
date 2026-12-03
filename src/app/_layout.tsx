import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ApplicationsProvider } from "@/app/context/ApplicationsContext";

export default function RootLayout() {
  return (
    <ApplicationsProvider>
      <StatusBar style="auto" />
      <Stack>
      <Stack.Screen name="index" options={{ title: "Job Finder" }} />
      <Stack.Screen name="form" options={{ title: "Application", presentation: "modal" }} />
      </Stack>
    </ApplicationsProvider>
  );
}
