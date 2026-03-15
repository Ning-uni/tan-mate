import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/uv-search', name: 'uv-search', component: () => import('../views/UVSearchView.vue') },
    {
      path: '/prevention',
      name: 'prevention',
      component: () => import('../views/PreventionPlanView.vue'),
    },
    {
  path: '/personalised-uv',
  name: 'personalised-uv',
  component: () => import('../views/PersonalisedUVView.vue'),
  },
 {
  path: '/awareness-result',
  name: 'awareness-result',
  component: () => import('../views/AwarenessResultView.vue'),
},
    {
    path: '/skin-chart',
    name: 'skin-chart',
    component: () => import('../views/SkinChartView.vue')
    },
    { path: '/reminder', name: 'reminder', component: () => import('../views/ReminderView.vue') },
    {
      path: '/awareness',
      name: 'awareness',
      component: () => import('../views/AwarenessView.vue'),
    },
  ],
})

export default router
