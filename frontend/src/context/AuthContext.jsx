import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
    getCurrentUser,
} from "../services/auth.js";
import { getOwnProfile, updateOwnProfile } from "../services/social.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function initializeAuth() {
            const access = localStorage.getItem("access_token");

            if (!access) {
                setLoading(false);
                return;
            }

            try {
                await refreshUser();
            } catch (error) {
                const status = error.response?.status;
                if (status === 401) {
                    // L'intercepteur tente déjà le refresh. S'il échoue réellement,
                    // il supprime les jetons via logoutRequest().
                    setUser(null);
                } else {
                    // Une coupure réseau ou une indisponibilité temporaire ne
                    // doit pas effacer une session valide.
                    setUser(null);
                }
            } finally {
                setLoading(false);
            }
        }

        initializeAuth();
    }, []);

    async function signIn(email, password) {
        const currentUser = await loginRequest(email, password);
        const profile = await getOwnProfile();
        const authenticatedUser = {
            ...currentUser,
            ...profile,
            username: profile.username || currentUser.username,
            email: profile.email || currentUser.email,
        };
        setUser(authenticatedUser);
        console.log(authenticatedUser);
        return authenticatedUser;
    }

    async function refreshUser() {
        const currentUser = await getCurrentUser();
        const profile = await getOwnProfile();
        const refreshedUser = {
            ...currentUser,
            ...profile,
            username: profile.username || currentUser.username,
            email: profile.email || currentUser.email,
        };
        setUser(refreshedUser);
        return refreshedUser;
    }

    async function updateUser(payload) {
        const updatedProfile = await updateOwnProfile(payload);
        setUser((currentUser) => ({
            ...currentUser,
            ...updatedProfile,
            username: updatedProfile.username || currentUser?.username,
            email: updatedProfile.email || currentUser?.email,
        }));
        return updatedProfile;
    }

    async function register(username, email, full_name, password) {
        const data = await registerRequest(username, email, full_name, password)
        console.log(data)
        return data;
    }


    function signOut() {
        logoutRequest();
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                signIn,
                signOut,
                register,
                refreshUser,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}