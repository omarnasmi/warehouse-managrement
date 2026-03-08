import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen bg-base-200">
      <aside className="w-16 md:w-64 shrink-0 bg-neutral flex flex-col">
      <Sidebar />
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <Header />
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 md:p-6">
        {children}
      </main>
      </div>
    </div>
  );
};

export default MainLayout;
