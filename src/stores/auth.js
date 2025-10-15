import { defineStore } from "pinia";
import { ref } from "vue";
import { auth } from "@/lib/firebase";
import { useToast } from '@/stores/toast'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, signOut, updateProfile } from "firebase/auth";

export const useAuthStore = defineStore("auth", () => {
    const user = ref(null);
    const loading = ref(true);
    const error = ref(null);

    const { showToast } = useToast()

    // listener auth state
    onAuthStateChanged(auth, async (u) => {
        if (u) {
            try {
                await u.reload()
                user.value = auth.currentUser
            } catch (e) {
                console.error("Error reloading user:", e)
                user.value = u
            }
        } else {
            user.value = null
        }
        loading.value = false;
    });

    async function register(email, password, username) {
        try {
            loading.value = true
            error.value = null
            const userCred = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCred.user;
            await updateProfile(user, {
                displayName: username
            })
            await sendEmailVerification(user)
            showToast("Register berhasil. lakukan verifikasi di email anda untuk melanjutkan login.")
        } catch (err) {
            console.error(err.message)
            error.value = err.message
        } finally {
            loading.value = false
        }

    }

    async function login(email, password) {
        try {
            loading.value = true;
            error.value = null;
            const userCred = await signInWithEmailAndPassword(auth, email, password);
            await userCred.user.reload()

            if (userCred.user.emailVerified) {
                user.value = userCred.user;
                showToast("Login berhasil")
            } else {
                showToast("Email belum terverifikasi. silahkan cek email anda.", "error")
                await signOut(auth)
            }
        } catch (err) {
            console.error(err.message)
            error.value = err.message
        } finally {
            loading.value = false
        }
    }

    async function logout() {
        await signOut(auth);
    }

    return { user, loading, error, register, login, logout };
})