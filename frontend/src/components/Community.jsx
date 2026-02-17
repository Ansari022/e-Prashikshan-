import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Updated Styles
const styles = {
    container: { padding: "30px", maxWidth: "900px", margin: "0 auto", fontFamily: "'Segoe UI', sans-serif" },
    header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" },
    postCard: { border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px", marginBottom: "20px", backgroundColor: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" },
    announcement: { border: "2px solid #f59e0b", backgroundColor: "#fffbeb" },
    badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "0.75em", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.5px" },
    inputGroup: { marginBottom: "30px", backgroundColor: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" },
    textarea: { width: "100%", padding: "15px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "1em", outline: "none", boxSizing: "border-box", resize: "vertical" },
    button: { padding: "10px 25px", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "0.95em" },
    secondaryButton: { padding: "8px 16px", backgroundColor: "#e2e8f0", color: "#475569", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.9em" },
    backButton: { background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: "1em", display: "flex", alignItems: "center", gap: "5px" },
    fileInputLabel: { cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", color: "#64748b", fontWeight: "600", fontSize: "0.9em", padding: "8px 12px", borderRadius: "6px", border: "1px dashed #cbd5e1" },
    imagePreview: { maxWidth: "100%", maxHeight: "300px", borderRadius: "8px", marginTop: "10px", border: "1px solid #e2e8f0" },
    commentSection: { marginTop: "15px", padding: "15px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" },
    commentBox: { marginBottom: "10px", paddingBottom: "10px", borderBottom: "1px solid #e2e8f0" }
};

const Community = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);

    // Post Creation States
    const [newContent, setNewContent] = useState("");
    const [isAnnouncement, setIsAnnouncement] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null); // Base64 string

    // Reply States
    const [activeReplyId, setActiveReplyId] = useState(null); // ID of post being replied to
    const [replyContent, setReplyContent] = useState("");
    const [expandedComments, setExpandedComments] = useState({}); // Map of postIds to boolean

    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const res = await axios.get("/api/community/posts");
            setPosts(res.data);
        } catch (err) {
            console.error("Error loading posts", err);
        }
    };

    // --- IMAGE HANDLING ---
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result); // Convert to Base64
            };
            reader.readAsDataURL(file);
        }
    };

    // --- SUBMIT POST ---
    const handlePost = async () => {
        if (!newContent.trim() && !selectedImage) return;

        const payload = {
            username: user.username || "Guest",
            content: newContent,
            type: isAnnouncement ? "ANNOUNCEMENT" : "DOUBT",
            imagePath: selectedImage // Sending Base64 string directly
        };

        try {
            await axios.post("/api/community/posts/create", payload);
            setNewContent("");
            setSelectedImage(null);
            setIsAnnouncement(false);
            fetchPosts();
        } catch (err) {
            alert("Failed to post. (If using a large image, it might be too big!)");
        }
    };

    // --- SUBMIT REPLY ---
    const handleReplySubmit = async (postId) => {
        if (!replyContent.trim()) return;

        const payload = {
            username: user.username,
            content: replyContent,
            imagePath: null
        };

        try {
            await axios.post(`/api/community/posts/${postId}/comment`, payload);
            setReplyContent("");
            setActiveReplyId(null);
            // Automatically expand comments to show the new one
            setExpandedComments(prev => ({ ...prev, [postId]: true }));
            fetchPosts();
        } catch (err) {
            alert("Failed to submit reply");
        }
    };

    const toggleComments = (postId) => {
        setExpandedComments(prev => ({ ...prev, [postId]: !prev[postId] }));
    };

    const handleVote = async (optionId) => {
        try {
            await axios.post(`/api/community/poll/${optionId}/vote?username=${user.username}`);
            fetchPosts();
        } catch (err) {
            alert(err.response?.data || "Error voting");
        }
    };

    return (
        <div style={{minHeight: "100vh", background: "#f8fafc"}}>
            <div style={styles.container}>
                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <button onClick={() => navigate(-1)} style={styles.backButton}>← Back</button>
                        <h1 style={{margin: "10px 0 0 0", color: "#1e293b"}}>Community Forum</h1>
                        <p style={{color: "#64748b", marginTop: "5px"}}>Ask doubts, share knowledge, and stay updated.</p>
                    </div>
                </div>

                {/* --- INPUT SECTION --- */}
                <div style={styles.inputGroup}>
                <textarea
                    style={styles.textarea}
                    rows="3"
                    placeholder={`What's on your mind, ${user.firstName}?`}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                />

                    {/* Image Preview */}
                    {selectedImage && (
                        <div style={{position: 'relative', width: 'fit-content'}}>
                            <img src={selectedImage} alt="Preview" style={{height: '100px', borderRadius: '8px', marginTop: '10px', border: '1px solid #cbd5e1'}} />
                            <button
                                onClick={() => setSelectedImage(null)}
                                style={{position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px'}}
                            >✕</button>
                        </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "15px", alignItems: "center" }}>
                        <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
                            {/* File Upload Button */}
                            <label style={styles.fileInputLabel}>
                                <input type="file" accept="image/*" onChange={handleImageChange} style={{display: 'none'}} />
                                📷 Add Image
                            </label>

                            {(user.role === "TEACHER" || user.role === "ADMIN") && (
                                <label style={{display: "flex", alignItems: "center", gap: "8px", color: "#d97706", fontWeight: "600", cursor: "pointer"}}>
                                    <input type="checkbox" checked={isAnnouncement} onChange={(e) => setIsAnnouncement(e.target.checked)} />
                                    Post as Announcement
                                </label>
                            )}
                        </div>
                        <button style={styles.button} onClick={handlePost}>Post Update</button>
                    </div>
                </div>

                {/* --- FEED SECTION --- */}
                {posts.map((post) => (
                    <div key={post.id} style={{ ...styles.postCard, ...(post.type === "ANNOUNCEMENT" ? styles.announcement : {}) }}>

                        {/* Post Header */}
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", alignItems: "center" }}>
                            <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                                <div style={{
                                    width: "40px", height: "40px", borderRadius: "50%",
                                    background: post.type === "ANNOUNCEMENT" ? "#f59e0b" : "#3b82f6",
                                    color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold"
                                }}>
                                    {post.author?.firstName?.[0]}
                                </div>
                                <div>
                                    <div style={{fontWeight: "bold", color: "#1e293b"}}>{post.author?.firstName} {post.author?.lastName}</div>
                                    <div style={{fontSize: "0.8em", color: "#94a3b8"}}>{new Date(post.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                            <span style={{...styles.badge, backgroundColor: post.type === "ANNOUNCEMENT" ? "#fef3c7" : "#e0f2fe", color: post.type === "ANNOUNCEMENT" ? "#d97706" : "#0284c7"}}>
                      {post.type}
                      </span>
                        </div>

                        {/* Post Content */}
                        <p style={{lineHeight: "1.6", color: "#334155", fontSize: "1.05em"}}>{post.content}</p>

                        {/* Render Image if exists */}
                        {post.imagePath && (
                            <img src={post.imagePath} alt="Post Attachment" style={styles.imagePreview} />
                        )}

                        {/* Polls */}
                        {post.type === "POLL" && (
                            <div style={{ marginTop: "15px", background: "#f8fafc", padding: "15px", borderRadius: "8px" }}>
                                {post.pollOptions.map(opt => (
                                    <button key={opt.id} onClick={() => handleVote(opt.id)}
                                            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", padding: "10px 15px", margin: "8px 0", border: "1px solid #cbd5e1", borderRadius: "6px", background: "white", cursor: "pointer" }}>
                                        <span>{opt.optionText}</span>
                                        <strong style={{color: "#2563eb"}}>{opt.votes?.length || 0} votes</strong>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Footer Actions */}
                        <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px solid #f1f5f9", display: "flex", gap: "15px" }}>
                            <button onClick={() => toggleComments(post.id)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontWeight: '600'}}>
                                💬 {post.comments?.length || 0} Comments
                            </button>
                            <button onClick={() => setActiveReplyId(post.id)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontWeight: '600'}}>
                                ↩ Reply
                            </button>
                        </div>

                        {/* --- REPLY BOX --- */}
                        {activeReplyId === post.id && (
                            <div style={{marginTop: "15px", display: 'flex', gap: '10px'}}>
                                <input
                                    type="text"
                                    placeholder="Write a reply..."
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                    style={{flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none'}}
                                />
                                <button onClick={() => handleReplySubmit(post.id)} style={styles.button}>Send</button>
                            </div>
                        )}

                        {/* --- COMMENTS LIST --- */}
                        {expandedComments[post.id] && post.comments?.length > 0 && (
                            <div style={styles.commentSection}>
                                {post.comments.map(comment => (
                                    <div key={comment.id} style={styles.commentBox}>
                                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                                            <strong style={{fontSize: '0.9em', color: '#334155'}}>
                                                {comment.author?.firstName} {comment.author?.role === 'TEACHER' ? '🎓' : ''}
                                            </strong>
                                            {comment.isAcceptedAnswer && <span style={{color: 'green', fontSize: '0.8em'}}>✅ Solution</span>}
                                        </div>
                                        <p style={{margin: '5px 0', fontSize: '0.95em', color: '#475569'}}>{comment.content}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>
                ))}
            </div>
        </div>
    );
};

export default Community;