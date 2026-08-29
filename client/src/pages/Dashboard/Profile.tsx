import { useEffect, useState } from "react"
import api from "../../api/AxiosInstance"

const Profile = () => {
    const [profileData,setProfileData] = useState({})

    useEffect(()=>{
        const ProfileInfo = async() => {
            const res = await api.get('/me')
            console.log(res.data)
            setProfileData(res.data)
        }
        ProfileInfo()
    },[])

  return (
    <div>Profile

        {profileData && (
            <>
                <p>Id: {profileData.id}</p>
                <p>Username: @{profileData.username}</p>
                <p>email: {profileData.email}</p>
            </>
        )}

    </div>
  )
}

export default Profile