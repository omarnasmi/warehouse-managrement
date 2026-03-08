import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { userStore } from "../lib/fakeData";

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        const user = userStore.authenticate(email, password);
        if (!user) {
            setError("Email ou mot de passe incorrect");
            return;
        }

        localStorage.setItem("token", "logged-in");
        localStorage.setItem("user", JSON.stringify({ name: user.name, email: user.email, role: user.role }));
        navigate("/");
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-base-200 px-4">
            <div className="w-full max-w-md bg-base-100 rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold mb-4 text-base-content">Connexion</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <p className="text-error text-sm">{error}</p>}
                <div>
                    <label className="text-sm font-medium text-base-content">Email</label>
                    <input
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input w-full"
                        required
                    />
                </div>
                <div>
                    <label className="text-sm font-medium text-base-content">Mot de passe</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input w-full"
                        required
                    />
                </div>
                <button className="btn btn-primary w-full" type="submit">
                    Se connecter
                </button>
                <p className="text-xs text-center text-base-content/50">Par défaut : admin / admin</p>
            </form>
            </div>
        </div>
    );
};

export default LoginPage;
