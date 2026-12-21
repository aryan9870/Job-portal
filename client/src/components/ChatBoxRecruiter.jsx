import { useContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { io } from "socket.io-client";

const ChatBox = () => {

    const { backendUrl, setShowChat, conversationId, setConversationId, user, selectedApplicant, setSelectedApplicant } = useContext(AppContext);

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");

    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);

    
    const fetchMessages = async () => {
        try {
            const { data } = await axios.get(
                `${backendUrl}/api/chats/${conversationId}/messages`,
                { withCredentials: true }
            );

            if (data.success) {
                console.log(data.messages);
                console.log(selectedApplicant);
                setMessages(data.messages);
            }

        } catch (error) {
            console.log(error.response?.data?.message || error.message);
        }
    };


    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim()) return;

        try {
            const { data } = await axios.post(
                `${backendUrl}/api/chats/${conversationId}/messages`,
                {
                    senderId: user.id,
                    message: message.trim()
                },
                { withCredentials: true }
            );

            if (data.success) {
                setMessage("");
            }

        } catch (error) {
            console.log(
                error.response?.data?.message || error.message
            );
        }
    };


    const closeChatWindow = () => {
        setSelectedApplicant(null);
        setConversationId(null);
        setShowChat(false);

    }

    useEffect(() => {
        if (conversationId) {
            fetchMessages();
        }
    }, [conversationId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    useEffect(() => {

        if (!conversationId) return;

        socketRef.current = io(backendUrl, {
            withCredentials: true,
        });

        socketRef.current.on("connect", () => {

            console.log("Socket connected:", socketRef.current.id);

            socketRef.current.emit("joinConversation", conversationId);

        });

        // Receive Messages
        socketRef.current.on("receiveMessage", (newMessage) => {
            setMessages((prev) => [...prev, newMessage]);
        });

        return () => {
            socketRef.current.disconnect();
        };

    }, [conversationId, backendUrl]);


    return (
        <div className="w-1/4 h-2/3 bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col fixed right-10 bottom-10">

            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b">
                <img src={selectedApplicant.applicant_image} className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                    
                </img>

                <div>
                    <h3 className="font-semibold text-gray-800">
                        {selectedApplicant.applicant_name}
                    </h3>
                </div>

                {/* Close Chat Button */}
                <button
                    onClick={closeChatWindow}
                    className="ml-auto text-gray-400 hover:text-gray-700 text-2xl font-semibold transition cursor-pointer"
                >
                    &times;
                </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-gray-50">

                
                
            {/* Chat Messages */}
            <div className="flex-1 p-4 space-y-2 overflow-y-auto bg-gray-50">

                {messages.length === 0 ? (
                    <p className="text-center text-sm text-gray-400">
                        No messages yet. Start a conversation!
                    </p>
                ) : (
                    messages.map((msg) => {
                        const isSender =
                            Number(msg.sender_id) === Number(user?.id);

                        return (
                            <div
                                key={msg.id}
                                className={`flex ${
                                    isSender ? "justify-end" : "justify-start"
                                }`}
                            >
                                <div className="max-w-[80%]">

                                    {/* Message Bubble */}
                                    <div
                                        className={`px-4 py-3 text-sm rounded-2xl ${
                                            isSender
                                                ? "bg-blue-600 text-white rounded-br-sm"
                                                : "bg-white border text-gray-700 rounded-bl-sm"
                                        }`}
                                    >
                                        {msg.message}
                                    </div>

                                    {/* Timestamp */}
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        {new Date(msg.created_at).toLocaleTimeString(
                                            "en-IN",
                                            {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            }
                                        )}
                                    </p>

                                </div>
                            </div>
                        );
                    })
                )}

                <div ref={messagesEndRef}></div>

            </div>


                
        </div>

            
        {/* Message Input */}
        <form
            onSubmit={sendMessage}
            className="p-3 border-t flex items-center gap-2"
        >
            <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-gray-100 rounded-full px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                </svg>
            </button>
        </form>


    </div>
    );
};

export default ChatBox;
