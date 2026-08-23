import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import {
  ProgressStepper,
  Step1CompanyBasics,
  Step2AdminSetup,
  Step3Departments,
  Step4PaySchedule,
  Step5ImportMigrate,
  Step6Complete,
  WizardNav,
  STEP_INFO,
  TOTAL_STEPS,
  type AdminRole,
  type Department,
  type FormData,
  type ImportedEmployee,
} from "@/components/screens/admin/company-setup";

const INITIAL_FORM_DATA: FormData = {
  companyName: "",
  industry: "",
  companySize: "",
  country: "",
  logoUploaded: false,
  adminName: "",
  adminEmail: "",
  adminPhone: "",
  password: "",
  confirmPassword: "",
  role: "owner",
  departments: [],
  payFrequency: "",
  currency: "",
  firstPayDate: "",
  setupPayscaleLater: false,
  importMethod: null,
  hasFile: false,
  importedData: [],
};

const CompanySetupWizardScreen = () => {
  const [background, muted] = useThemeColor(["background", "muted"]);

  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");

  const updateFormData = (field: string, value: string | boolean | Department[] | AdminRole | ImportedEmployee[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const goNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return (
          !!formData.companyName &&
          !!formData.industry &&
          !!formData.companySize
        );
      case 2:
        return (
          !!formData.adminName &&
          !!formData.adminEmail &&
          !!formData.password &&
          formData.password === formData.confirmPassword
        );
      case 3:
        return formData.departments.length >= 1;
      case 4:
        return (
          !!formData.payFrequency &&
          !!formData.currency &&
          !!formData.firstPayDate
        );
      case 5:
        return formData.importMethod !== null;
      default:
        return true;
    }
  };

  const stepInfo = STEP_INFO[currentStep] ?? { title: "", subtitle: "" };
  const showHeader = currentStep <= 5;
  const showStepper = currentStep <= 5;
  const showNav = currentStep <= 5;
  const canSkip = currentStep >= 3 && currentStep <= 5;

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {showStepper && (
          <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
            <ProgressStepper currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          </View>
        )}

        {showHeader && (
          <View
            style={{
              paddingTop: currentStep === 1 ? 8 : 0,
              paddingBottom: 20,
              paddingHorizontal: 24,
              gap: 6,
            }}
          >
            {currentStep > 1 && (
              <View style={{ marginBottom: 12 }}>
                <BackButton onPress={goBack} />
              </View>
            )}
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: mutedForeground,
                letterSpacing: 0.5,
              }}
            >
              Step {currentStep} of {TOTAL_STEPS}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 26,
                color: foreground,
                letterSpacing: -0.75,
                lineHeight: 32,
              }}
            >
              {stepInfo.title}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 14,
                color: mutedForeground,
                lineHeight: 20,
                marginTop: 4,
              }}
            >
              {stepInfo.subtitle}
            </Text>
          </View>
        )}

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingBottom: 24,
            gap: 14,
          }}
        >
          {currentStep === 1 && (
            <Step1CompanyBasics
              data={{
                companyName: formData.companyName,
                industry: formData.industry,
                companySize: formData.companySize,
                country: formData.country,
                logoUploaded: formData.logoUploaded,
              }}
              onUpdate={updateFormData}
            />
          )}

          {currentStep === 2 && (
            <Step2AdminSetup
              data={{
                adminName: formData.adminName,
                adminEmail: formData.adminEmail,
                adminPhone: formData.adminPhone,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
                role: formData.role,
              }}
              onUpdate={updateFormData}
            />
          )}

          {currentStep === 3 && (
            <Step3Departments
              departments={formData.departments}
              onUpdateDepartments={(deps: Department[]) =>
                updateFormData("departments", deps)
              }
            />
          )}

          {currentStep === 4 && (
            <Step4PaySchedule
              data={{
                payFrequency: formData.payFrequency,
                currency: formData.currency,
                firstPayDate: formData.firstPayDate,
                setupPayscaleLater: formData.setupPayscaleLater,
              }}
              onUpdate={updateFormData}
            />
          )}

          {currentStep === 5 && (
            <Step5ImportMigrate
              importMethod={formData.importMethod}
              importedData={formData.importedData}
              hasFile={formData.hasFile}
              onUpdate={updateFormData}
            />
          )}

          {currentStep === 6 && (
            <Step6Complete
              companyName={formData.companyName}
              employeeCount={formData.importedData.length}
              onGoToDashboard={() => {}}
              onInviteTeam={() => {}}
            />
          )}
        </ScrollView>

        {showNav && (
          <WizardNav
            canProceed={canProceed()}
            isLastBeforeComplete={currentStep === TOTAL_STEPS - 1}
            onContinue={goNext}
            onSkip={goNext}
            canSkip={canSkip}
          />
        )}
      </View>
    </View>
  );
};

export default CompanySetupWizardScreen;
