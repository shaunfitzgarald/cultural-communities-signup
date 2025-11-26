import React, { useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";

const AuthContext = React.createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    async function signup(email, password, additionalData = {}) {
        if (!auth) throw new Error("Firebase is not initialized. Check your .env file.");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Auth Profile if displayName provided
        if (additionalData.displayName) {
            await updateProfile(user, {
                displayName: additionalData.displayName
            });
        }

        // Create user document in Firestore
        if (db) {
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                email: user.email,
                photoURL: user.photoURL || "",
                ...additionalData,
                createdAt: new Date().toISOString()
            });
        }

        return userCredential;
    }

    function login(email, password) {
        if (!auth) throw new Error("Firebase is not initialized.");
        return signInWithEmailAndPassword(auth, email, password);
    }

    function logout() {
        if (!auth) throw new Error("Firebase is not initialized.");
        return signOut(auth);
    }

    async function updateUserProfile(data) {
        if (!currentUser || !auth) return;

        // Update Auth profile (displayName, photoURL)
        if (data.displayName || data.photoURL) {
            await updateProfile(currentUser, {
                displayName: data.displayName,
                photoURL: data.photoURL
            });
        }

        // Update Firestore document
        if (db) {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, data);

            // Refresh local profile state
            const docSnap = await getDoc(userRef);
            if (docSnap.exists()) {
                setUserProfile(docSnap.data());
            }
        }
    }

    useEffect(() => {
        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user && db) {
                // Fetch user profile from Firestore
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUserProfile(docSnap.data());
                } else {
                    setUserProfile(null);
                }
            } else {
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userProfile,
        login,
        signup,
        logout,
        updateUserProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
