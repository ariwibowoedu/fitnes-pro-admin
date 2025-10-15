import { onMounted, ref, watch } from "vue";
import dayjs from "dayjs";

export function useTimeLeft(startDate, membershipMonths = 3) {
    const timeLeft = ref('')
    const daysLeft = ref(0)
    const expired = ref(false)

    const calcTimeLeft = () => {
        if (!startDate) return
        const start = dayjs(startDate)
        const end = start.add(membershipMonths, 'month')
        const now = dayjs()
        const diff = end.diff(now, 'day')

        daysLeft.value = diff
        expired.value = diff <= 0

        if (diff > 30) {
            const months = Math.floor(diff / 30)
            timeLeft.value = `${months} Months left`
        } else if (diff > 0) {
            timeLeft.value = `${diff} Days left`
        } else {
            timeLeft.value = 'Expired'
        }
    }

    onMounted(calcTimeLeft)
    watch(() => [startDate, membershipMonths], calcTimeLeft)

    return {
        timeLeft,
        daysLeft,
        expired
    }
}