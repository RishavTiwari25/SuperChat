import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { createNewChat } from '../../../apiCalls/chat';
import { showLoader, hideLoader } from '../../../redux/loaderSlice';
import { setAllChats , setSelectedChat} from '../../../redux/userSlice';
import moment from 'moment';


function UserList({searchKey , socket,onlineUsers}){
    const { allUsers, allChats , user : currentUser, selectedChat}  = useSelector((state) => state.userReducer );
     const dispatch = useDispatch();
  const getMemberIds = (chat) => Array.isArray(chat.members) ? chat.members.map((m) => String(m?._id || m)) : [];

  const normalizeText = (value) => String(value || '').trim().toLowerCase();

    const startNewChat = async(searcheduserId)=>{
      try {
        if (!currentUser?._id || !searcheduserId?._id) {
          toast.error('Unable to create chat: missing user info');
          return;
        }
        dispatch(showLoader());
        const response = await createNewChat([currentUser._id, searcheduserId._id]);
        dispatch(hideLoader());

        if (response?.success) {
          toast.success('Chat created successfully');
          const newChat = response.data;
          const updatedChats = [...allChats, newChat];
          dispatch(setAllChats(updatedChats));
          dispatch(setSelectedChat(newChat));
        } else {
          toast.error(response?.message || 'Failed to create chat');
        }
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Failed to create chat');
        dispatch(hideLoader());
      }
    };

    const openChat = (selectedUserId) => {
      const chat = allChats.find((chat) => {
        const ids = getMemberIds(chat);
        return ids.includes(String(selectedUserId)) && ids.includes(String(currentUser?._id));
      });

      if(chat){
        dispatch(setSelectedChat(chat));
      }
    }

    const IsSelectedChat = (userId) => {
      if (!selectedChat) return false;
      const ids = getMemberIds(selectedChat);
      return ids.includes(String(userId));
    }

    const getLastMessagePreview = (userId) => {
      const chat = allChats.find((c) => {
        const ids = getMemberIds(c);
        return ids.includes(String(userId)) && ids.includes(String(currentUser?._id));
      });

      if (!chat || !chat.LastMessage) return '';
      const last = chat?.LastMessage;
      const text = (last && typeof last === 'object' && last.text) ? String(last.text).trim() : '';
      if (!text) return '';

      const isYou = String(last.sender) === String(currentUser?._id);
      const truncated = text.length > 50 ? text.slice(0, 20) + '…' : text;
      return isYou ? `You: ${truncated}` : truncated;
    }

    const getLastMessageTimestamp = (userId)=>{
      const chat = allChats.find((c) => {
        const ids = getMemberIds(c);
        return ids.includes(String(userId)) && ids.includes(String(currentUser?._id));
      });
      if(!chat || !chat?.LastMessage) return '';
      const ts = chat.LastMessage.createdAt;
      return ts ? moment(ts).format('hh:mm A') : '';
    }

    const getUnreadCount = (chat) => {
      const unread = chat?.unreadMessageCount;
      if (!unread) return 0;
      if (typeof unread === 'number') return unread;
      
      if (typeof unread === 'object') {
        const userKey = String(currentUser?._id || '');
        if (userKey in unread && typeof unread[userKey] === 'number') {
          return unread[userKey];
        }
        for (const key in unread) {
          if (key === userKey && typeof unread[key] === 'number') {
            return unread[key];
          }
        }
      }
      
      return 0;
    }

    function formatName(user){
      const f = (user?.firstname || '').trim();
      const l = (user?.lastname || '').trim();
      const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
      return [cap(f), cap(l)].filter(Boolean).join(' ');
    }

    const normalizedKey = normalizeText(searchKey);

    const sortedUsers = allUsers
        .filter((user) => {
          const firstName = normalizeText(user.firstname);
          const lastName = normalizeText(user.lastname);
          const email = normalizeText(user.email);
          const matchesKey =
            firstName.includes(normalizedKey) ||
            lastName.includes(normalizedKey) ||
            email.includes(normalizedKey);
            const inExistingChat = allChats.some((chat) => {
            const ids = getMemberIds(chat);
            return ids.includes(String(user._id));
          });
          return !normalizedKey || matchesKey || inExistingChat;
        })
        .sort((userA, userB) => {
          const chatA = allChats.find((c) => {
            const ids = getMemberIds(c);
            return ids.includes(String(userA._id)) && ids.includes(String(currentUser?._id));
          });
          const chatB = allChats.find((c) => {
            const ids = getMemberIds(c);
            return ids.includes(String(userB._id)) && ids.includes(String(currentUser?._id));
          });
          
          const timeA = chatA?.LastMessage?.createdAt ? new Date(chatA.LastMessage.createdAt).getTime() : 0;
          const timeB = chatB?.LastMessage?.createdAt ? new Date(chatB.LastMessage.createdAt).getTime() : 0;
          return timeB - timeA; // Most recent first
        });

    return (
      sortedUsers
        .map((user) => {
          const chat = allChats.find((c) => {
            const ids = getMemberIds(c);
            return ids.includes(String(user._id)) && ids.includes(String(currentUser?._id));
          });
          const unreadCount = chat ? getUnreadCount(chat) : 0;

          return (
          <div className="user-search-filter" onClick={() => openChat(user._id)} key={user._id}>
            <div className={ IsSelectedChat(user._id) ? "selected-user" : "filtered-user"}>
              <div className="filter-user-display">
                {user.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt="user-profile-pic"
                    className={IsSelectedChat(user._id) ? "user-profile-image user-selected-avatar" : "user-profile-image"}
                    style={
                      onlineUsers && Array.isArray(onlineUsers) && onlineUsers.includes(String(user._id))
                        ? { border: '2px solid green' }
                        : undefined
                    }
                  />
                ) : (
                  <div
                    className={IsSelectedChat(user._id) ? "user-default-avatar user-selected-avatar" : "user-default-avatar"}
                    style={
                      onlineUsers && Array.isArray(onlineUsers) && onlineUsers.includes(String(user._id))
                        ? { border: '2px solid green' }
                        : undefined
                    }
                  >
                    {(user.firstname?.charAt(0) || '').toUpperCase()}{(user.lastname?.charAt(0) || '').toUpperCase()}
                  </div>
                )}
                {typeof unreadCount === 'number' && unreadCount > 0 && <span className="unread-count-badge">{unreadCount}</span>}
              </div>
              <div className="filter-user-details">
                <div className="user-display-name">
                  {formatName(user)}
                </div>
                <div className="user-display-email">{getLastMessagePreview(user._id) || 'No messages yet'}</div>
              </div>
              <div className="user-time">{getLastMessageTimestamp(user._id)}</div>
              
              {
                (() => {
                  const hasExistingChat = allChats.some((chat) => {
                    const ids = getMemberIds(chat);
                    return ids.includes(String(user._id)) && ids.includes(String(currentUser?._id));
                  });
                  
                  if (hasExistingChat) return null;
                  return (
                    <div className="user-start-chat">
                      <button className="user-start-chat-btn" onClick={(event) => {
                        event.stopPropagation();
                        startNewChat(user);
                      }}>
                        Start Chat
                      </button>
                    </div>
                  );
                })()
              }
            </div>
          </div>
        );
        })
    );
}

export default UserList;
