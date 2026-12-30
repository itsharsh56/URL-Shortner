/* eslint-disable no-unused-vars */
import React from 'react'
import HomePage from './pages/HomePage'
import LoginForm from './components/LoginForm'
import AuthPage from './pages/AuthPage'
import { Outlet } from '@tanstack/react-router'
import Navbar from './components/NavBar'

const RootLayout = () => {
    return (
        <div className="min-h-screen">
            <Navbar />

            <div>
                <Outlet />
            </div>
        </div>
    )
}

export default RootLayout