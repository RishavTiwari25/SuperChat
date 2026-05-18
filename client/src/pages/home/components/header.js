
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function Header({socket}){
     const { user } = useSelector(state => state.userReducer);
     const navigate = useNavigate();
      function getFullName(){
          const fname = (user?.firstname || '').toLowerCase();
          const lname = (user?.lastname || '').toLowerCase();
          const f = fname ? fname.charAt(0).toUpperCase() + fname.slice(1) : '';
          const l = lname ? lname.charAt(0).toUpperCase() + lname.slice(1) : '';
          return `${f} ${l}`.trim();
      }

     function getInitials(){
          const f = (user?.firstname || '').trim().charAt(0).toUpperCase();
          const l = (user?.lastname || '').trim().charAt(0).toUpperCase();
          return `${f}${l}` || '--';
     }

     const logout = () => {
            localStorage.removeItem('token');
            navigate('/login');
            socket.emit('user-offline', user._id); // Notify server about user logout to update online users list
     }

    return (
        
<div className="app-header">
    <div className="app-logo">
        <img src="https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8ZW58MHx8fHx8fDA%3D&auto=format&fit=crop&w=200&q=80" alt="Earth" className="logo-image" />
        <span className="logo-text">Super Chat</span>
        </div>
    <div className="app-user-profile">
         {user?.profilePic && <img src={user.profilePic} alt="Profile-pic" className="logged-user-profile-pic" onClick={() => navigate('/profile')} />}
        {!user?.profilePic && (
            <div className="logged-user-profile-pic" onClick={() => navigate('/profile')}>
                {getInitials()}
            </div>
        )}          
        <div className="logged-user-name">{getFullName()}</div>
        <button className="logout-button" onClick={ logout }>
            <i className="fa fa-sign-out" aria-hidden="true"></i>
        </button>
    </div>
</div>
)}

export default Header;