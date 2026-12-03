import { useEffect } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert,} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useForm, Controller, type FieldErrors, type Resolver } from "react-hook-form";
import { applicationSchema, type AppliecationFormData as ApplicationFormData } from "@/app/schemas/applicationSchema";
import { STATUSES, STATUS_COLORS } from "@/app/types/application";
import { useApplicationsContext } from "@/app/context/ApplicationsContext";
import { SafeAreaView } from "react-native-safe-area-context";

const defaultValues: ApplicationFormData = {
  company: "",
  jobTitle: "",
  location: "",
  dateApplied: "",
  status: "Applied",
  salaryMin: "",
  salaryMax: "",
  interviewDate: "",
  offerAmount: "",
  contectEmail: "",
  notes: "",
};

const applicationResolver: Resolver<ApplicationFormData> = async (values) => {
  const result = applicationSchema.safeParse(values);
  if (result.success) {
    return { values: result.data, errors: {} };
  }

  const errors: Record<string, { type: string; message: string }> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !errors[field]) {
      errors[field] = { type: issue.code, message: issue.message };
    }
  }
  return { values: {}, errors: errors as FieldErrors<ApplicationFormData> };
};

export default function FormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const router = useRouter();
  const { applications, addApplication, updateApplication, deleteApplication } =
    useApplicationsContext();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormData>({
    resolver: applicationResolver,
    defaultValues,
    mode: "onTouched",
  });

  const status = watch("status");

  // Clear fields that no longer apply when status changes
  useEffect(() => {
    if (status !== "Interview") {
      setValue("interviewDate", "");
    }
    if (status !== "Offer") {
      setValue("offerAmount", "");
    }
  }, [status, setValue]);

  // Load existing application for edit
  useEffect(() => {
    if (id) {
      const app = applications.find((a) => a.id === id);
      if (app) {
        reset({
          company: app.company,
          jobTitle: app.jobTitle,
          location: app.location,
          dateApplied: app.dateApplied,
          status: app.status,
          salaryMin: app.salaryMin,
          salaryMax: app.salaryMax,
          interviewDate: app.interviewDate,
          offerAmount: app.offerAmount,
          contectEmail: app.contactEmail,
          notes: app.notes,
        });
      }
    }
  }, [id, applications, reset]);

  const onSubmit = async (data: ApplicationFormData) => {
    const { contectEmail, ...applicationData } = data;
    const application = {
      ...applicationData,
      interviewDate: applicationData.interviewDate ?? "",
      contactEmail: contectEmail,
    };

    if (isEdit && id) {
      await updateApplication(id, application);
    } else {
      await addApplication(application);
    }
    router.back();
  };

  const onDelete = () => {
  if (!id) return;

  const confirmDelete = async () => {
    await deleteApplication(id);
    router.replace("/");
  };

  if (Platform.OS === "web") {
    if (window.confirm("Are you sure you want to delete this application?")) {
      confirmDelete();
    }
  } else {
    Alert.alert("Delete application?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: confirmDelete,
      },
    ]);
  }
};

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Field label="Company *" error={errors.company?.message}>
            <Controller
              control={control}
              name="company"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.company && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="e.g. Acme Corp"
                  autoCapitalize="words"
                />
              )}
            />
          </Field>

          <Field label="Job Title *" error={errors.jobTitle?.message}>
            <Controller
              control={control}
              name="jobTitle"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.jobTitle && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="e.g. Frontend Developer"
                  autoCapitalize="words"
                />
              )}
            />
          </Field>

          <Field label="Location *" error={errors.location?.message}>
            <Controller
              control={control}
              name="location"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.location && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="City or Remote"
                  autoCapitalize="words"
                />
              )}
            />
          </Field>

          <Field label="Date Applied * (YYYY-MM-DD)" error={errors.dateApplied?.message}>
            <Controller
              control={control}
              name="dateApplied"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.dateApplied && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="2026-03-15"
                  keyboardType="numbers-and-punctuation"
                />
              )}
            />
          </Field>

          <Field label="Status *" error={errors.status?.message}>
            <Controller
              control={control}
              name="status"
              render={({ field: { onChange, value } }) => (
                <View style={styles.statusRow}>
                  {STATUSES.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => onChange(s)}
                      style={[
                        styles.statusBtn,
                        value === s && {
                          backgroundColor: STATUS_COLORS[s],
                          borderColor: STATUS_COLORS[s],
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          value === s && styles.statusTextSelected,
                        ]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </Field>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Salary Min" error={errors.salaryMin?.message}>
                <Controller
                  control={control}
                  name="salaryMin"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.input, errors.salaryMin && styles.inputError]}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="60000"
                      keyboardType="number-pad"
                    />
                  )}
                />
              </Field>
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Field label="Salary Max" error={errors.salaryMax?.message}>
                <Controller
                  control={control}
                  name="salaryMax"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.input, errors.salaryMax && styles.inputError]}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="90000"
                      keyboardType="number-pad"
                    />
                  )}
                />
              </Field>
            </View>
          </View>

          {status === "Interview" && (
            <Field label="Interview Date * (YYYY-MM-DD)" error={errors.interviewDate?.message}>
              <Controller
                control={control}
                name="interviewDate"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.interviewDate && styles.inputError]}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="2026-03-20"
                    keyboardType="numbers-and-punctuation"
                  />
                )}
              />
            </Field>
          )}

          {status === "Offer" && (
            <Field label="Offer Amount *" error={errors.offerAmount?.message}>
              <Controller
                control={control}
                name="offerAmount"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.offerAmount && styles.inputError]}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="85000"
                    keyboardType="number-pad"
                  />
                )}
              />
            </Field>
          )}

          <Field label="Contact Email" error={errors.contectEmail?.message}>
            <Controller
              control={control}
              name="contectEmail"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.contectEmail && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="recruiter@company.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
          </Field>

          <Field label="Notes (max 500)" error={errors.notes?.message}>
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, styles.notes, errors.notes && styles.inputError]}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Any notes..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              )}
            />
          </Field>

          <Pressable
            style={[styles.saveBtn, isSubmitting && { opacity: 0.6 }]}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={isSubmitting}
          >
            <Text style={styles.saveText}>{isEdit ? "Update" : "Save"} Application</Text>
          </Pressable>

          {isEdit && (
            <Pressable style={styles.deleteBtn} onPress={onDelete}>
              <Text style={styles.deleteText}>Delete Application</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { padding: 16, paddingBottom: 40 },
  field: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#0F172A",
  },
  inputError: { borderColor: "#EF4444", backgroundColor: "#FEF2F2" },
  notes: { minHeight: 100 },
  error: { color: "#EF4444", fontSize: 13, marginTop: 4 },
  row: { flexDirection: "row" },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#fff",
  },
  statusText: { fontSize: 14, color: "#64748B", fontWeight: "500" },
  statusTextSelected: { color: "#fff", fontWeight: "600" },
  saveBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  deleteBtn: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  deleteText: { color: "#EF4444", fontSize: 15, fontWeight: "600" },
});
