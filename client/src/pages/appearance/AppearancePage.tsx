import { Sidebar } from '@/widgets/Sidebar/Sidebar';
import { TopNavbar } from '@/widgets/TopNavbar/TopNavbar';
import { useState } from "react";
import { AppearanceContent } from '@/widgets/AppearanceContent/AppearanceContent';

export function AppearancePage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    return (
        <section className='flex'>
            <aside>
                <Sidebar isOpen={isSidebarOpen} />
            </aside>
            <main className="flex h-screen flex-1 flex-col overflow-hidden">

                <header>
                    <TopNavbar onToggleSidebar={() =>
                        setIsSidebarOpen((prev) => !prev)
                    } />
                </header>

                <section className="flex-1 overflow-y-auto">
                    <AppearanceContent />
                </section>
            </main>
        </section>

    )
}
