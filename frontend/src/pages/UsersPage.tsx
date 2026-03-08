import { useState } from "react";
import { userStore } from "../lib/fakeData";
import type { User } from "../lib/fakeData";

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>(() => userStore.getAll());
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<User["role"]>("OPERATOR");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.some((u) => u.email === email)) {
      alert("Un utilisateur avec cet email existe déjà.");
      return;
    }
    const item = userStore.add({ name, email, password, role });
    setUsers([...users, item]);
    setShowForm(false);
    setName(""); setEmail(""); setPassword(""); setRole("OPERATOR");
  };

  const handleDelete = (id: string) => {
    const user = users.find((u) => u.id === id);
    if (user?.email === "admin") {
      alert("Impossible de supprimer l'admin par défaut.");
      return;
    }
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    userStore.delete(id);
    setUsers(users.filter((u) => u.id !== id));
  };

  return (
    <div className="mt-4 mb-4 px-4">
      <div className="mb-6 flex flex-wrap gap-4 items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-base-content mb-1">Utilisateurs</h2>
          <p className="text-sm text-base-content/60">Gestion des comptes utilisateurs.</p>
        </div>
        <button className="btn btn-primary h-10" onClick={() => setShowForm(true)}>
          + Nouvel Utilisateur
        </button>
      </div>

      <div className="overflow-x-auto bg-base-100 rounded-md shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-base-200 text-base-content/70">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Nom</th>
              <th className="hidden sm:table-cell px-4 py-3 text-left font-medium">Email</th>
              <th className="hidden md:table-cell px-4 py-3 text-left font-medium">Mot de passe</th>
              <th className="px-4 py-3 text-left font-medium">Rôle</th>
              <th className="px-4 py-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-base-200 hover:bg-base-200/40">
                <td className="px-4 py-3 font-medium text-base-content">{u.name}</td>
                <td className="hidden sm:table-cell px-4 py-3 text-base-content/70">{u.email}</td>
                <td className="hidden md:table-cell px-4 py-3 text-base-content/50 font-mono text-xs">{u.password}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    u.role === "ADMIN" ? "bg-purple-100 text-purple-700" :
                    u.role === "MANAGER" ? "bg-blue-100 text-blue-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(u.id)}
                    className="btn text-xs py-1 px-3 text-red-600 hover:bg-red-50"
                    disabled={u.email === "admin"}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-base-100 w-full max-w-md rounded-lg shadow-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-base-content/50 hover:text-base-content">✕</button>
            <h3 className="text-lg font-semibold mb-4">Nouvel Utilisateur</h3>
            <form className="space-y-3" onSubmit={handleAdd}>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <input type="text" className="input w-full" placeholder="Nom complet"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <input type="text" className="input w-full" placeholder="Email ou identifiant"
                  value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Mot de passe</label>
                <input type="text" className="input w-full" placeholder="Mot de passe"
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Rôle</label>
                <select className="input w-full" value={role} onChange={(e) => setRole(e.target.value as User["role"])}>
                  <option value="ADMIN">ADMIN</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="OPERATOR">OPERATOR</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
