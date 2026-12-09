import AdminSidebar from "./AdminSidebar";

interface AdminLayoutProps {
  activeItem: string;
  children: React.ReactNode;
}

export default function AdminLayout({ activeItem, children }: AdminLayoutProps) {
  return (
    <div className="bg-background-secondary pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        {/* Sidebar + Content */}
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
          <AdminSidebar activeItem={activeItem} />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
