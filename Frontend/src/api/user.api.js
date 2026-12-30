import axiosInstance from "../utils/axiosInstance"

export const loginUser = async (password,email) =>{
    const {data} = await axiosInstance.post("/api/auth/login",{email,password})
    return data
}

export const registerUser = async (name,password,email) =>{
    const {data} = await axiosInstance.post("/api/auth/register",{name,email,password})
    return data
}

export const logoutUser = async () =>{
    const {data} = await axiosInstance.post("/api/auth/logout")
    return data
}

export const getCurrentUser = async () =>{
    const {data} = await axiosInstance.get("/api/auth/me")
    return data
}

export const getAllUserUrls = async () =>{
    const {data} = await axiosInstance.post("/api/user/urls")
    return data
}

export const updateProfile = async (name) => {
    const { data } = await axiosInstance.patch("/api/user/profile", { name })
    return data.user
}

export const changePassword = async (currentPassword, newPassword) => {
    await axiosInstance.patch("/api/user/password", { currentPassword, newPassword })
}
