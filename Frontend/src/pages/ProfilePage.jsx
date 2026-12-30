import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'

import { login, logout } from '../store/slice/authSlice'

import {
    updateProfile,
    changePassword,
    logoutUser
} from '../api/user.api'

import {
    Eye,
    EyeOff,
    LogOut
} from 'lucide-react'


// Common Tailwind CSS classes

const input = 'mt-1 w-full rounded-lg border border-gray-300 p-3 focus:outline-blue-600'

const button = 'rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed'

// Reusable password input component

function PasswordField({ name, label }) {

    const [visible, setVisible] = useState(false)

    const current = name === 'currentPassword'

    return (
        <div>

            <label htmlFor={name}>
                {label}
            </label>

            <div className="relative">

                <input
                    id={name}
                    name={name}
                    className={input + ' pr-12'}
                    type={visible ? 'text' : 'password'}
                    autoComplete={
                        current
                            ? 'current-password'
                            : 'new-password'
                    }
                    minLength={current ? undefined : 12}
                    required
                />

                <button
                    type="button"
                    className="absolute inset-y-0 right-0 px-3 text-gray-600"
                    aria-label={(visible ? 'Hide ' : 'Show ') + label}
                    onClick={() => setVisible(!visible)}
                >
                    {visible
                        ? <EyeOff size={18} />
                        : <Eye size={18} />
                    }
                </button>

            </div>

        </div>
    )
}


// Main Profile Component

export default function ProfilePage() {

    // Get current user from Redux

    const user = useSelector(state => state.auth.user)

    const dispatch = useDispatch()

    const navigate = useNavigate()

    const client = useQueryClient()


    // State variables

    const [showForm, setShowForm] = useState(false)

    const [busy, setBusy] = useState(false)

    const [error, setError] = useState('')

    const [message, setMessage] = useState('')


    // Prevent rendering without user information

    if (!user) return null


    // Clear authentication information

    function clearSession() {

        client.clear()

        dispatch(logout())

        return navigate({
            to: '/auth',
            replace: true
        })
    }


    // Common function for loading and error handling

    async function run(action) {

        if (busy) return

        setBusy(true)

        setError('')

        setMessage('')

        try {

            await action()

        } catch (err) {

            if (err.status === 401) {
                return clearSession()
            }

            setError(err.message || 'Please try again.')

        } finally {

            setBusy(false)

        }
    }


    // Update user's name

    function handleName(event) {

        event.preventDefault()

        const name = new FormData(event.currentTarget)
            .get('name')
            .trim()

        run(async () => {

            if (!name) {
                throw new Error('Enter your name.')
            }

            const updated = await updateProfile(name)

            // Update Redux state

            dispatch(login(updated))

            // Update React Query cache

            client.setQueryData(
                ['currentUser'],
                { user: updated }
            )

            setMessage('Name saved.')

        })
    }


    // Change password

    function handlePassword(event) {

        event.preventDefault()

        const fields = new FormData(event.currentTarget)

        run(async () => {

            const password = fields.get('newPassword')

            if (password !== fields.get('confirmPassword')) {

                throw new Error(
                    'The new passwords do not match.'
                )

            }

            await changePassword(
                fields.get('currentPassword'),
                password
            )

            // Login again after password change

            await clearSession()

        })
    }


    // Logout user

    function handleLogout() {

        run(async () => {

            await logoutUser()

            await clearSession()

        })
    }


    // Profile page UI

    return (

        <main className="min-h-[calc(100vh-4rem)] bg-gray-50 p-4 sm:p-10">

            <div className="mx-auto max-w-lg space-y-6 rounded-xl bg-white p-6 shadow">

                {/* Back to Dashboard */}

                <Link
                    to="/dashboard"
                    className="text-sm text-blue-700"
                >
                    Back to dashboard
                </Link>


                {/* User Avatar and Information */}

                <header className="flex items-center gap-4">

                    <span
                        className="grid size-14 shrink-0 place-items-center
                        rounded-full bg-blue-600 text-2xl text-white"
                    >
                        {user.name.charAt(0).toUpperCase()}
                    </span>

                    <div className="min-w-0 wrap-anywhere">

                        <h1 className="text-xl font-bold">
                            {user.name}
                        </h1>

                        <p className="text-gray-600">
                            {user.email}
                        </p>

                    </div>

                </header>


                {/* Update Name Form */}

                <form
                    onSubmit={handleName}
                    className="space-y-3"
                >

                    <label className="block">

                        Full name

                        <input
                            key={user.name}
                            name="name"
                            defaultValue={user.name}
                            className={input}
                            maxLength={80}
                            required
                        />

                    </label>

                    <button
                        disabled={busy}
                        className={button}
                    >
                        Save name
                    </button>

                </form>


                {/* Success Message */}

                {message && (

                    <p
                        role="status"
                        className="text-green-700"
                    >
                        {message}
                    </p>

                )}


                {/* Error Message */}

                {error && (

                    <p
                        role="alert"
                        className="text-red-700"
                    >
                        {error}
                    </p>

                )}


                {/* Change Password Section */}

                <section className="space-y-4 border-t border-gray-200 pt-5">

                    <button
                        className="font-medium text-blue-700 cursor-pointer hover:underline disabled:cursor-not-allowed"
                        disabled={busy}
                        aria-expanded={showForm}

                        onClick={() => {

                            setShowForm(!showForm)

                            setError('')

                            setMessage('')

                        }}
                    >

                        {showForm
                            ? 'Cancel password change'
                            : 'Change password'
                        }

                    </button>


                    {/* Password Form */}

                    {showForm && (

                        <form
                            onSubmit={handlePassword}
                            className="space-y-4"
                        >

                            <PasswordField
                                name="currentPassword"
                                label="Current password"
                            />

                            <PasswordField
                                name="newPassword"
                                label="New password"
                            />

                            <PasswordField
                                name="confirmPassword"
                                label="Confirm new password"
                            />

                            <p className="text-sm text-gray-600">

                                Use at least 12 characters, up to 72 bytes.
                                Changing your password signs you out
                                on all devices.

                            </p>

                            <button
                                disabled={busy}
                                className={button}
                            >
                                Update password
                            </button>

                        </form>

                    )}

                </section>


                {/* Logout Button */}

                <button
                    onClick={handleLogout}
                    disabled={busy}
                    className="flex items-center gap-2 font-medium text-red-700 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    <LogOut size={18} />

                    Log out

                </button>

            </div>

        </main>

    )
}