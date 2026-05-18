import { useEffect, useCallback } from "react";  
import { useNavigate } from "react-router-dom";
import { getLoggedUser , getAllUsers } from "../apiCalls/users";
import { useDispatch } from "react-redux";
import { showLoader , hideLoader} from '../redux/loaderSlice';
import toast from "react-hot-toast";
import { setUser, setAllUsers , setAllChats } from '../redux/userSlice';
import { getAllChats } from "../apiCalls/chat";


function ProtectedRoute({children}) {
    const dispatch = useDispatch();

    const navigate = useNavigate();

    const fetchLoggedUser = useCallback(async () => {
        try {
            dispatch(showLoader());
            const response = await getLoggedUser();
            dispatch(hideLoader());

            if (response?.success) {
                dispatch(setUser(response.data));
            } else {
                toast.error(response?.message || 'Please login again');
                navigate('/login');
            }
        } catch (error) {
            dispatch(hideLoader());
            navigate('/login');
        }
    }, [navigate, dispatch]);

    const fetchAllUsers = useCallback(async () => {
        try { 
            dispatch(showLoader());
            const response = await getAllUsers();
            dispatch(hideLoader());

            if (response?.success) {
                dispatch(setAllUsers(response.data));
            } else {
                toast.error(response?.message || 'Please login again');
                navigate('/login');
            }
            
        } catch (error) {
            dispatch(hideLoader());
            navigate('/login');
        }
    }, [navigate, dispatch]);

    const getCurrentUserChats = useCallback(async () => {
        try {
            const response = await getAllChats();
            if(response?.success){
                dispatch(setAllChats(response.data)); 
            }
        } catch (error) {
            navigate('/login');
        }
    }, [navigate, dispatch]);

    useEffect(() => {
        if (localStorage.getItem('token')) {
            fetchLoggedUser();
            fetchAllUsers();
            getCurrentUserChats();
        } else {
            navigate('/login');
        }
    }, [fetchLoggedUser, fetchAllUsers, getCurrentUserChats, navigate]);
return(
    <div>
        {children}
    </div>
)
}


export default ProtectedRoute;