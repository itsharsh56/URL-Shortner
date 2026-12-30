import { createRoute, redirect } from "@tanstack/react-router"
import { rootRoute } from "./routeTree.js"

export const homePageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    beforeLoad: () => {
        throw redirect({
            to: '/dashboard',
            replace: true
        })
    }
})