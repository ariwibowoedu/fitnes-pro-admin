import { defineStore } from "pinia";
import { ref } from "vue";
import { db } from "@/lib/firebase";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, startAfter, updateDoc, where } from "firebase/firestore";
import { useToast } from '@/stores/toast';
import dayjs from "dayjs";

export const useMemberStore = defineStore('members', () => {
    const members = ref([])
    const { showToast } = useToast()
    const loading = ref(false)
    const lastVisible = ref(null)
    const hasMore = ref(true)
    const searchTerm = ref('')
    const sortByExpiry = ref(false)

    const colRef = collection(db, 'members')

    const getExpiryInfo = (member) => {
        const start = dayjs(member.startDate)
        const end = start.add(Number(member.membership || 0), "month")
        const daysLeft = end.diff(dayjs(), 'day')
        return { endDate: end.toDate(), daysLeft }
    }

    const fetchMembers = async ({ reset = false } = {}) => {
        try {
            loading.value = true
            if (reset) {
                members.value = []
                lastVisible.value = null
                hasMore.value = true
            }

            let q
            if (searchTerm.value) {
                const keyword = searchTerm.value.toLowerCase()
                console.log('Searching for:', keyword)
                q = query(
                    colRef,
                    orderBy('name_lower'),
                    where('name_lower', ">=", keyword),
                    where("name_lower", "<=", keyword + '\uf8ff'),
                    limit(10)
                )
            } else {
                q = query(colRef, orderBy('createdAt', 'desc'), limit(10))
            }

            if (lastVisible.value) {
                q = query(q, startAfter(lastVisible.value))
            }

            const snapshot = await getDocs(q)

            if (!snapshot.empty) {
                const newData = snapshot.docs.map((m) => {
                    const data = m.data();
                    const expiry = getExpiryInfo(data);
                    return {
                        id: m.id,
                        ...data,
                        endDate: expiry.endDate,
                        daysLeft: expiry.daysLeft,
                    };
                });

                members.value = [...members.value, ...newData];
                lastVisible.value = snapshot.docs[snapshot.docs.length - 1];
                if (snapshot.size < 10) hasMore.value = false;
            } else {
                hasMore.value = false;
            }

            // --- SORT BY EXPIRED (OPTIONAL CLIENT-SIDE) ---
            if (sortByExpiry.value) {
                members.value.sort((a, b) => a.daysLeft - b.daysLeft);
            }
        } catch (err) {
            console.error(err)
            showToast(`Error: ${err.message}`, 'error')
        } finally {
            loading.value = false
        }
    }


    const fetchMemberById = async (id) => {
        try {
            loading.value = true
            const docRef = doc(db, "members", id)
            const snap = await getDoc(docRef)
            if (snap.exists()) {
                return {
                    id: snap.id,
                    ...snap.data()
                }
                return null
            }
        } catch (err) {
            console.error(err)
            showToast(`Error. ${err.message}`, "error")
            return null
        } finally {
            loading.value = false
        }
    }


    const createMember = async (data) => {
        try {
            loading.value = true
            const docRef = await addDoc(colRef, {
                ...data,
                name_lower: data.name.toLowerCase(),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            })

            if (docRef && docRef.id) {
                members.value.unshift({
                    id: docRef.id,
                    ...data,
                })
            }
            showToast('New member has been added', 'success')
            // await fetchMembers({ reset: true })
        } catch (err) {
            console.error(err)
            showToast(`Error. ${err.message}`, "error")
        } finally {
            loading.value = false
        }
    }


    const updateMember = async (id, data) => {
        try {
            loading.value = true
            await updateDoc(doc(db, "members", id), {
                ...data,
                name_lower: data.name.toLowerCase(),
                updatedAt: serverTimestamp()
            })
            members.value = members.value.map((m) => m.id === id ? { ...m, ...data } : m)
            showToast('Member has been updated', 'success')
            // fetchMembers({ reset: true })
        } catch (err) {
            console.error(err)
            showToast(`Error. ${err.message}`, "error")
        } finally {
            loading.value = false
        }
    }


    const deleteMember = async (id) => {
        try {
            loading.value = true
            await deleteDoc(doc(db, "members", id))
            members.value = members.value.filter((m) => m.id !== id)
            showToast('Member has been deleted', 'success')
            // fetchMembers({ reset: true })
        } catch (err) {
            console.error(err)
            showToast(`Error. ${err.message}`, "error")
        } finally {
            loading.value = false
        }
    }

    return {
        sortByExpiry,
        members,
        loading,
        hasMore,
        searchTerm,
        fetchMembers,
        fetchMemberById,
        createMember,
        updateMember,
        deleteMember
    }
})

