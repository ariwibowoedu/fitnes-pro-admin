import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/modules/landing/LandingView.vue')
    },
    {
      path: '/login',
      component: () => import('@/modules/auth/AuthPage.vue')
    },
    {
      path: '/dashboard',
      component: () => import('@/modules/admin/DashboardView.vue'),
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/members',
      component: () => import('@/modules/admin/MemberView.vue'),
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('@/modules/NotFound.vue')
    }
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  if (authStore.loading) {
    const unwatch = authStore.$subscribe(() => {
      unwatch();
      if (to.meta.requiresAuth && !authStore.user) {
        next("/login");
      } else {
        next();
      }
    });
  } else {
    if (to.meta.requiresAuth && !authStore.user) {
      next("/login");
    } else {
      next();
    }
  }
})

export default router
