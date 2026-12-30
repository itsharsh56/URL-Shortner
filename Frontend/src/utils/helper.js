import { redirect } from "@tanstack/react-router"
import { getCurrentUser } from "../api/user.api"
import { login, logout } from "../store/slice/authSlice"

export const checkAuth = async ({ context }) => {
    const { queryClient, store } = context

    let data

    try {
        data = await queryClient.fetchQuery({
            queryKey: ["currentUser"],
            queryFn: getCurrentUser,
            retry: false,
            staleTime: 0
        })
    } catch (error) {
        if (error.status !== 401) {
            throw error
        }
    }

    if (!data?.user) {
        queryClient.clear()
        store.dispatch(logout())

        throw redirect({
            to: "/auth",
            replace: true
        })
    }

    store.dispatch(login(data.user))
}