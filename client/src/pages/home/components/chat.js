import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import toast from "react-hot-toast";

import { createNewMessage, getAllMessages } from "../../../apiCalls/message";
import { clearUnreadMessages, getAllChats } from "../../../apiCalls/chat";
import { hideLoader, showLoader } from "../../../redux/loaderSlice";
import { setAllChats } from "../../../redux/userSlice";
import EmojiPicker from "emoji-picker-react";

function GetMessage({ messages, currentUserId }) {
    const formatTime = (timestamp) => {
        const now = moment();
        const diff = now.diff(moment(timestamp), "days");

        if (diff < 1) {
            return `Today  ${moment(timestamp).format("hh:mm A")}`;
        }

        if (diff === 1) {
            return `Yesterday  ${moment(timestamp).format("hh:mm A")}`;
        }

        return moment(timestamp).format("DD/MM/YYYY hh:mm A");
    };

    return (
        <div className="main-chat-area" id="main-chat-area">
            {messages.map((message) => {
                const isOwn = String(message.sender) === String(currentUserId);
                const bubbleClass = isOwn ? "send-message" : "received-message";
                const isRead = isOwn && Boolean(message.read);

                return (
                    <div
                        key={message._id || `${message.sender}-${message.createdAt}`}
                        className="message-container"
                        style={{ justifyContent: isOwn ? "flex-end" : "flex-start" }}
                    >
                        <div className="message-wrapper" style={{ alignItems: isOwn ? "flex-end" : "flex-start" }}>
                            <div
                                className="message-timestamp"
                                style={isOwn ? { textAlign: "right", marginLeft: "100px" } : { textAlign: "left", marginRight: "100px" }}
                            >
                                {formatTime(message.createdAt)}
                            </div>
                            <div className={bubbleClass}>
                                {message.text && <span>{message.text}</span>}
                                {message.image && (
                                    <img src={message.image} alt="image" className="message-image" />
                                )}
                                {isRead && (
                                    <span className="message-read-tick" aria-label="Read by receiver" title="Read by receiver">
                                        <i className="fa fa-check" aria-hidden="true" />
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function ChatArea({ socket }) {
    const dispatch = useDispatch();
    const { selectedChat, user, allUsers } = useSelector((state) => state.userReducer);
    const [text, setText] = useState("");
    const [allMessage, setAllMessage] = useState([]);
    const [isSending, setIsSending] = useState(false);
    const [isTyping , setIsTyping] = useState(false);
    const typingTimeoutRef = useRef(null);
    const [showemojiPicker, setShowEmojiPicker] = useState(false);
    const emojiRef = useRef(null);

    const memberIds = Array.isArray(selectedChat?.members)
        ? selectedChat.members.map((member) => String(member?._id || member))
        : [];
    const otherMemberId = memberIds.find((id) => id !== String(user?._id));
    const otherUser = allUsers.find((u) => String(u._id) === String(otherMemberId));
    const headerTitle = otherUser ? `${otherUser.firstname} ${otherUser.lastname}` : "Chat";

    const selectedChatUnreadCount = (() => {
        const unread = selectedChat?.unreadMessageCount;
        if (!unread) return 0;

        if (typeof unread === "number") {
            return unread;
        }

        if (typeof unread === "object") {
            const userKey = String(user?._id || "");
            if (userKey && typeof unread[userKey] === "number") {
                return unread[userKey];
            }
        }

        return 0;
    })();

    const formatName = (targetUser) => {
        const first = (targetUser?.firstname || "").trim();
        const last = (targetUser?.lastname || "").trim();
        const cap = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : "");

        return [cap(first), cap(last)].filter(Boolean).join(" ");
    };

    const sendMessage = async (image) => {
        if (!selectedChat?._id || !user?._id || (!text.trim() && !image) || isSending) return;

        try {
            setIsSending(true);

            const payload = {
                chatId: selectedChat._id,
                sender: user._id,
                text: text.trim(),
                image: image || undefined,
            };

            const messageToEmit = {
                ...payload,
                members: selectedChat.members.map((member) => String(member?._id || member)),
                read: false,
                createdAt: new Date().toISOString(),
            };

            socket?.emit("send-message", messageToEmit);

            const response = await createNewMessage(payload);

            if (response?.success) {
                if (response.data) {
                    setAllMessage((previousMessages) => [...previousMessages, response.data]);
                }

                const chatsResponse = await getAllChats();
                if (chatsResponse?.success) {
                    setShowEmojiPicker(false);
                    dispatch(setAllChats(chatsResponse.data));
                }

                setText("");
            } else {
                toast.error(response?.message || "Failed to send message");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to send message");
        } finally {
            setIsSending(false);
        }
    };

    const sendImage = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
            await sendMessage(reader.result);
        };
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        if (!selectedChat?._id) return;
        if (selectedChatUnreadCount <= 0) return;

        let isActive = true;

        const clearUnread = async () => {
            try {
                socket?.emit("clear-unread", {
                    chatId: selectedChat._id,
                    members: selectedChat.members.map((member) => member?._id || member),
                });

                await clearUnreadMessages(selectedChat._id);

                const chatsResponse = await getAllChats();
                if (isActive && chatsResponse?.success) {
                    dispatch(setAllChats(chatsResponse.data));
                }
            } catch (error) {
                console.error("Failed to clear unread messages:", error);
            }
        };
    
        clearUnread();

        return () => {
            isActive = false;
        };
    }, [dispatch, selectedChat?._id, selectedChat?.members, selectedChatUnreadCount, socket]);

    useEffect(() => {
        if (!socket) return;

        const handleStartedTyping = (data) => {
            if (selectedChat?._id === data?.chatId && data?.sender !== String(user?._id)) {
                setIsTyping(true);
                if (typingTimeoutRef.current) {
                    clearTimeout(typingTimeoutRef.current);
                }

                typingTimeoutRef.current = setTimeout(() => {
                    setIsTyping(false);
                    typingTimeoutRef.current = null;
                }, 2000);
            }
        };

        socket.off("started-typing", handleStartedTyping);
        socket.on("started-typing", handleStartedTyping);

        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = null;
            }

            setIsTyping(false);
            socket.off("started-typing", handleStartedTyping);
        };
    }, [socket, selectedChat?._id, user?._id]);

    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (message) => {
            if (!selectedChat?._id || !message?.chatId || String(message.chatId) !== String(selectedChat._id)) {
                return;
            }

            setAllMessage((previousMessages) => [...previousMessages, message]);
        };

        socket.off("receive-message", handleReceiveMessage);
        socket.on("receive-message", handleReceiveMessage);

        return () => {
            socket.off("receive-message", handleReceiveMessage);
        };
    }, [selectedChat?._id, socket]);

    useEffect(() => {
        const msgContainer = document.getElementById("main-chat-area");
        if (!msgContainer) return;

        msgContainer.scrollTop = msgContainer.scrollHeight;
    }, [allMessage.length]);

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!showemojiPicker) return;
            if (emojiRef.current && !emojiRef.current.contains(e.target)) {
                // if click is not on the emoji button
                if (!e.target.classList || !e.target.classList.contains('send-emoji-btn')) {
                    setShowEmojiPicker(false);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showemojiPicker]);

    useEffect(() => {
        if (!selectedChat?._id) {
            setAllMessage([]);
            return;
        }

        let isActive = true;

        const run = async () => {
            try {
                dispatch(showLoader());
                const response = await getAllMessages(selectedChat._id);
                dispatch(hideLoader());

                if (isActive && response?.success) {
                    setAllMessage(response.data);
                } else {
                    toast.error(response?.message || "Failed to fetch messages");
                }
            } catch (error) {
                dispatch(hideLoader());
                if (isActive) {
                    toast.error(error?.response?.data?.message || "Failed to fetch messages");
                }
            }
        };

        run();

        return () => {
            isActive = false;
        };
    }, [dispatch, selectedChat?._id]);

    return (
        <div className="app-chat-area">
            <div className="app-chat-area-header">{formatName(otherUser) || headerTitle}</div>
            <GetMessage messages={allMessage} currentUserId={user?._id} />
                {isTyping && <div className="typing-indicator"><i>Typing...</i></div>}
            <div className="send-message-div">
                    {showemojiPicker && (
                        <div
                            ref={emojiRef}
                            style={{ position: 'absolute', bottom: '60px', right: '10px', zIndex: 1500 }}
                            className="emoji-picker-wrapper"
                        >
                            <EmojiPicker onEmojiClick={(emojiData) => {
                                const emoji = (emojiData && (emojiData.emoji || emojiData?.native)) || '';
                                setText((prev) => String(prev || '') + emoji);
                            }} />
                        </div>
                    )}
                <input
                    type="text"
                    className="send-message-input"
                    placeholder="Type a message"
                    value={text}
                    onChange={(e) => {
                        setText(e.target.value);
                        socket?.emit('user-typing', {
                            chatId: selectedChat?._id,
                            members: selectedChat?.members?.map((member) => String(member?._id || member)),
                            sender: user?._id,
                        });
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") sendMessage();
                    }}
                    disabled={isSending}
                />

                 <label htmlFor = "file">
                    <i className = "fa fa-picture-o send-image-btn"></i>
                    <input
                        type = "file"
                        id = "file"
                        style = {{display : "none"}}
                        accept = "image/jpg, image/jpeg, image/png,image/gif"
                        onChange={sendImage}>
                    </input>        
                 </label>

                <i
                    className="fa fa-smile-o send-emoji-btn"
                    aria-hidden="true"
                    onClick={()=> setShowEmojiPicker((prev) => !prev)}
                    style={isSending ? { pointerEvents: "none", opacity: 0.6 } : undefined}
                />

                <i
                    className="fa fa-paper-plane send-message-btn"
                    aria-hidden="true"
                    onClick={isSending ? undefined : sendMessage}
                    style={isSending ? { pointerEvents: "none", opacity: 0.6 } : undefined}
                />
            </div>
        </div>
    );
}

export default ChatArea;
