import { OnboardingPreviewProvider } from "../model/OnboardingPreviewProvider";

type StepLayoutProps = {
    left: React.ReactNode,
    children: React.ReactNode;
};

/**
 * Full-viewport onboarding shell. The page itself never scrolls: the card fills the
 * screen, the left preview scales to fit, and only the right side scrolls if a step
 * is taller than a very small window.
 */
export function StepLayout({ left, children }: StepLayoutProps) {
    return (
        <OnboardingPreviewProvider>
            <main className="flex h-dvh bg-gradient-to-br from-orange-100 via-white to-orange-50 p-4 lg:p-6">
                <div className="mx-auto flex h-full w-full max-w-7xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.08)]">

                    {/* Left Side */}
                    <div className="hidden w-[42%] border-r border-slate-100 bg-gradient-to-br from-orange-50 to-white lg:block">
                        {left}
                    </div>

                    {/* Right Side */}
                    <div className="flex flex-1 flex-col overflow-y-auto px-8 py-8 lg:px-16 xl:px-20">
                        {/* my-auto centers the step vertically, but lets it scroll from the top if it's taller than the window */}
                        <div className="my-auto flex w-full justify-center">
                            {children}
                        </div>
                    </div>

                </div>
            </main>
        </OnboardingPreviewProvider>
    );
}
