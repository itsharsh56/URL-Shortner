import { useSelector } from 'react-redux'
import { Link } from '@tanstack/react-router'

const ProfilePage = () => {

    const user = useSelector((state) => state.auth.user)

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">

            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">

                <h1 className="text-2xl font-bold mb-6 text-center">
                    My Profile
                </h1>

                <div className="mb-4">
                    <p className="text-gray-500">Full Name</p>
                    <p className="font-semibold">{user.name}</p>
                </div>

                <div className="mb-6">
                    <p className="text-gray-500">Email</p>
                    <p className="font-semibold">{user.email}</p>
                </div>

                <Link
                    to="/dashboard"
                    className="text-blue-500 hover:underline"
                >
                    Back to Dashboard
                </Link>

            </div>

        </div>
    )
}

export default ProfilePage