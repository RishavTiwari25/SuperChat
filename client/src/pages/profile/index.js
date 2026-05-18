import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { uploadProfilePic } from "../../apiCalls/users";
import { showLoader, hideLoader } from "../../redux/loaderSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { setUser } from "../../redux/userSlice";

function Profile(){
    const { user } = useSelector(state => state.userReducer);
    const [image, setImage] = useState('');
    const dispatch = useDispatch();

    useEffect(() => {
        if(user?.profilePic){
            setImage(user.profilePic);
        }
    }, [user])

    function getInitials(){
          const f = (user?.firstname || '').trim().charAt(0).toUpperCase();
          const l = (user?.lastname || '').trim().charAt(0).toUpperCase();
          return `${f}${l}` || '--';
     }

     function getFullName(){
          const fname = (user?.firstname || '').toLowerCase();
          const lname = (user?.lastname || '').toLowerCase();
          const f = fname ? fname.charAt(0).toUpperCase() + fname.slice(1) : '';
          const l = lname ? lname.charAt(0).toUpperCase() + lname.slice(1) : '';
          return `${f} ${l}`.trim();
      }

            const onFileChange = (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => {
                        setImage(reader.result);
                };
        };

    const updateProfilePicture = async () => {
        try {
            dispatch(showLoader());
            const response = await uploadProfilePic(image);
            dispatch(hideLoader());

            if(response.success){
                toast.success(response.message || 'Profile picture updated successfully');
                dispatch(setUser(response.data)); // Update user in Redux store with new profile picture
            }
            else{
                toast.error(response.message || 'Error uploading profile picture');
            }
        } catch (error) {
            toast.error(error.message || 'Error uploading profile picture');
            dispatch(hideLoader());
        }        
    }


    return (
                    
            <div className="profile-page-container">
                    <div className="profile-pic-container">
                      {image && 
                            <img src={image} 
                            alt="Profile Pic" 
                            className="user-profile-pic-upload" 
                        />
                      }
                        {!image && (
                            <div className="user-default-profile-avatar">
                                {getInitials()}
                            </div>
                        )}
                    </div>

                    <div className="profile-info-container">
                        <div className="user-profile-name">
                            <h1>{getFullName()}</h1>
                        </div>
                        <div>
                            <b>Email: </b>{user?.email}
                        </div>
                        <div>
                            <b>Account Created: </b>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                        <div className="select-profile-pic-container">
                            <input type="file" onChange={onFileChange} />
                            <button className="upload-image-btn" onClick={updateProfilePicture}>Upload Image</button>
                        </div>
                    </div>
                </div>

    )
}

export default Profile;