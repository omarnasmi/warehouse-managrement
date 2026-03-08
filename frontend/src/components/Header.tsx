const Header = () => {
  const stored = localStorage.getItem("user");
  const user = stored ? JSON.parse(stored) : null;

  return (
    <header className="bg-primary text-white px-4 py-3 flex justify-between items-center gap-2">
      <h1 className="text-base md:text-2xl font-bold truncate">Warehouse Management</h1>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-sm hidden sm:inline">{user?.name || "Invité"}</span>
        <span className="text-xs opacity-70 hidden sm:inline">({user?.role || ""})</span>
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      </div>
    </header>
  );
};

export default Header;