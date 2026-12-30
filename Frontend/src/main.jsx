import { createRoot } from 'react-dom/client'

import './index.css'

import {
    QueryClient,
    QueryClientProvider
} from '@tanstack/react-query'

import {
    RouterProvider,
    createRouter,
    createHashHistory
} from '@tanstack/react-router'

import { routeTree } from './routing/routeTree.js'

import store from './store/store.js'

import { Provider } from 'react-redux'


// React Query Client

export const queryClient = new QueryClient()


// TanStack Router

const router = createRouter({

    routeTree,

    history: import.meta.env.PROD
        ? createHashHistory()
        : undefined,

    context: {
        queryClient,
        store
    }

})


// Render Application

createRoot(document.getElementById('root')).render(

    <Provider store={store}>

        <QueryClientProvider client={queryClient}>

            <RouterProvider router={router} />

        </QueryClientProvider>

    </Provider>

)