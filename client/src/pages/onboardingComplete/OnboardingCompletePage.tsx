import { StepLayout } from "@/features/onboarding/components/StepLayout";
import { CommonHero } from "@/features/onboarding/components/CommonHero";
import { CompletionCard } from "./ui/CompletionCard";

export function OnboardingCompletePage() {
  return (
    <StepLayout left={<CommonHero />}>
      <CompletionCard />
    </StepLayout>
  );
}
