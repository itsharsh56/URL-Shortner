import { createRoute, createRootRoute } from "@tanstack/react-router"
import { homePageRoute } from "./homepage"
import { authRoute } from "./auth.route.js"
import { dasboardRoute } from "./dashboard"
import RootLayout from "../RootLayout.jsx"
import ProfilePage from "../pages/ProfilePage.jsx"
import { checkAuth } from "../utils/helper.js"


export const rootRoute = createRootRoute({
    component: RootLayout
})

export const routeTree =rootRoute.addChildren([
    homePageRoute, 
    authRoute, 
    dasboardRoute,
    createRoute({
        getParentRoute: () => rootRoute,
        path: "/profile",
        beforeLoad: checkAuth,
        component: ProfilePage
    })
])