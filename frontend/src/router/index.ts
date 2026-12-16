import MecanicienView from "@/views/MecanicienView.vue";
import { createRouter, createWebHistory } from "vue-router";
import BookingView from "../views/BookingView.vue";
import CatalogueView from "../views/CatalogueView.vue";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import MyAppointmentsView from "../views/MyAppointmentsView.vue";
import MyRepairsView from "../views/MyRepairsView.vue";
import RegisterView from "../views/RegisterView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/register", name: "register", component: RegisterView },
    { path: "/login", name: "login", component: LoginView },

    { path: "/catalogue", name: "catalogue", component: CatalogueView },
    { path: "/reservation", name: "reservation", component: BookingView },
    {
      path: "/mes-rendezvous",
      name: "mes-rendezvous",
      component: MyAppointmentsView,
    },
    {
      path: "/mes-reparations",
      name: "mes-reparations",
      component: MyRepairsView,
    },

    { path: "/mecanicien", name: "mecanicien", component: MecanicienView },
  ],
});

export default router;
