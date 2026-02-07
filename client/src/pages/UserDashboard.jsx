import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
    const [activeTab, setActiveTab] = useState('my-issues'); // 'my-issues', 'community'
    const [issues, setIssues] = useState([]);
    const [notices, setNotices] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showAdModal, setShowAdModal] = useState(false);
    const [currentAd, setCurrentAd] = useState(null);

    // Poll for updates (Not real socket yet, but preparing)
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
                if (!token) return;

                const issuesRes = await axios.get('http://localhost:5000/api/issues/my-issues', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIssues(issuesRes.data);

                const dashboardRes = await axios.get('http://localhost:5000/api/dashboard/data');
                setNotices(dashboardRes.data.notices);
                setAlerts(dashboardRes.data.alerts);
                setAds(dashboardRes.data.ads);

                // Show Popup if ads exist and haven't been seen this session (simple version: just show latest)
                if (dashboardRes.data.ads.length > 0 && !sessionStorage.getItem('adSeen')) {
                    setCurrentAd(dashboardRes.data.ads[0]); // Show latest
                    setShowAdModal(true);
                    sessionStorage.setItem('adSeen', 'true');
                }

                setLoading(false);
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const closeAdModal = () => {
        setShowAdModal(false);
    };

    const [selectedImage, setSelectedImage] = useState(null);

    return (
        <div className="flex flex-col md:flex-row gap-6 relative">
            {/* Lightbox Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 z-[60] flex items-center justify-center p-4 cursor-pointer animate-fade-in"
                    onClick={() => setSelectedImage(null)}
                >
                    <button className="absolute top-4 right-4 text-white text-4xl font-bold">&times;</button>
                    <img
                        src={selectedImage}
                        alt="Full View"
                        className="max-h-[90vh] max-w-[95vw] object-contain rounded shadow-2xl"
                        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking image
                    />
                </div>
            )}

            {/* Ad Modal */}
            {showAdModal && currentAd && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden relative animate-bounce-in">
                        <button
                            onClick={closeAdModal}
                            className="absolute top-2 right-2 bg-gray-200 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-300 font-bold"
                        >
                            &times;
                        </button>
                        <img src={currentAd.image} alt={currentAd.shopName} className="w-full h-48 object-cover" />
                        <div className="p-6 text-center">
                            <h3 className="text-xl font-bold text-blue-800 mb-2">{currentAd.shopName}</h3>
                            <p className="text-gray-600 mb-4">{currentAd.description}</p>
                            <a href={`tel:${currentAd.phone}`} className="inline-block bg-green-600 text-white px-6 py-2 rounded-full font-bold hover:bg-green-700 transition">
                                📞 Call Now: {currentAd.phone}
                            </a>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content: Alerts & Issues */}
            <div className="flex-1">
                {/* Emergency Alerts */}
                {alerts.length > 0 && (
                    <div className="mb-6 space-y-2">
                        {alerts.map(alert => (
                            <div key={alert._id} className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow animate-pulse">
                                <p className="font-bold flex items-center">🚨 {alert.title}</p>
                                <p>{alert.message}</p>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex justify-between items-center mb-6">
                    <div className="flex bg-gray-200 rounded p-1">
                        <button
                            className={`px-4 py-2 rounded font-bold ${activeTab === 'my-issues' ? 'bg-white shadow' : 'text-gray-600'}`}
                            onClick={() => setActiveTab('my-issues')}
                        >
                            My Complaints
                        </button>
                        <button
                            className={`px-4 py-2 rounded font-bold ${activeTab === 'community' ? 'bg-white shadow' : 'text-gray-600'}`}
                            onClick={() => setActiveTab('community')}
                        >
                            <span className="mr-2">🌍</span> Community
                        </button>
                    </div>
                    <Link to="/submit-complaint" className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 font-medium">
                        + Submit Issue
                    </Link>
                </div>

                {/* Feed Content */}
                {loading ? <p>Loading...</p> : activeTab === 'community' ? (
                    <CommunityFeed onImageClick={setSelectedImage} />
                ) : (
                    <div className="grid gap-4">
                        {issues.length === 0 ? (
                            <p className="text-gray-500">No complaints submitted yet.</p>
                        ) : (
                            issues.map(issue => (
                                <div key={issue._id} className="bg-white p-4 rounded shadow border-l-4 border-green-500">
                                    <div className="flex justify-between">
                                        <h3 className="font-bold text-lg">{issue.title}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 rounded text-sm ${issue.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                                                issue.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>{issue.status}</span>
                                            <button
                                                onClick={async () => {
                                                    if (!window.confirm('Delete this complaint?')) return;
                                                    try {
                                                        const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
                                                        await axios.delete(`http://localhost:5000/api/issues/${issue._id}`, {
                                                            headers: { Authorization: `Bearer ${token}` }
                                                        });
                                                        setIssues(prev => prev.filter(i => i._id !== issue._id));
                                                    } catch (err) { alert('Failed to delete'); }
                                                }}
                                                className="text-gray-400 hover:text-red-600 ml-2"
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">{issue.department} • {new Date(issue.createdAt).toLocaleDateString()}</p>
                                    <div className="flex gap-2 text-sm text-gray-500">
                                        <span>🆔 {issue.complaintId}</span>
                                    </div>
                                    {issue.status === 'Resolved' && (
                                        <div className="mt-2 text-sm bg-green-50 p-2 rounded">
                                            <strong>Resolution:</strong> {issue.resolutionNotes}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Warning Footer */}
                <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-sm flex items-center">
                    ⚠️ Misuse of this platform including fake or spam complaints will lead to permanent account blocking and legal consequences.
                </div>
            </div>

            {/* Sidebar: Notices & Ads */}
            <div className="w-full md:w-80 space-y-6">
                {/* Notices */}
                <div className="bg-white p-4 rounded shadow">
                    <h3 className="font-bold text-lg mb-4 text-green-800 border-b pb-2">📢 Notice Board</h3>
                    {notices.length === 0 ? <p className="text-sm text-gray-500">No notices.</p> : (
                        <ul className="space-y-3">
                            {notices.map(notice => (
                                <li key={notice._id} className="border-b last:border-0 pb-2">
                                    <h4 className="font-semibold text-sm">{notice.title}</h4>
                                    <p className="text-xs text-gray-600 mt-1">{notice.content}</p>
                                    <span className="text-xs text-gray-400">{new Date(notice.createdAt).toLocaleDateString()}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Local Ads */}
                {ads.length > 0 && (
                    <div className="bg-white p-4 rounded shadow">
                        <h3 className="font-bold text-lg mb-4 text-blue-800 border-b pb-2">🏪 Local Businesses</h3>
                        {/* Rotating Card - simplified to list or carousel */}
                        <div className="space-y-4">
                            {ads.map(ad => (
                                <div key={ad._id} className="border rounded p-2">
                                    {ad.image && <img src={ad.image} alt={ad.shopName} className="w-full h-32 object-cover rounded mb-2" />}
                                    <h4 className="font-bold">{ad.shopName}</h4>
                                    <p className="text-sm text-gray-600">{ad.description}</p>
                                    <p className="text-xs font-semibold mt-1">📞 {ad.phone}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


const CommunityFeed = ({ onImageClick }) => {
    const [feed, setFeed] = useState([]);
    const [userInfo, setUserInfo] = useState(JSON.parse(localStorage.getItem('userInfo')));

    useEffect(() => {
        fetchFeed();
    }, []);

    const fetchFeed = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/issues/community', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            setFeed(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleLike = async (issueId) => {
        try {
            const { data: newLikes } = await axios.put(`http://localhost:5000/api/issues/${issueId}/like`, {}, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });

            setFeed(prev => prev.map(issue =>
                issue._id === issueId ? { ...issue, likes: newLikes } : issue
            ));
        } catch (error) {
            console.error("Error liking issue", error);
        }
    };

    const handleComment = async (e, issueId) => {
        e.preventDefault();
        const text = e.target.comment.value;
        if (!text) return;

        try {
            const { data: newComment } = await axios.post(`http://localhost:5000/api/issues/${issueId}/comment`, { text }, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });

            e.target.reset();
            setFeed(prev => prev.map(issue =>
                issue._id === issueId ? { ...issue, comments: [...issue.comments, newComment] } : issue
            ));
        } catch (error) {
            alert('Failed to post comment');
        }
    };

    const handleDelete = async (issueId) => {
        if (!window.confirm('Are you sure you want to delete this post?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/issues/${issueId}`, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            setFeed(prev => prev.filter(issue => issue._id !== issueId));
        } catch (error) {
            alert('Failed to delete post');
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            {feed.map(issue => (
                <div key={issue._id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <span className="font-bold text-gray-800">{issue.user?.name || 'Unknown User'}</span>
                            <span className="text-gray-500 text-sm mx-2">•</span>
                            <span className="text-gray-500 text-xs">{new Date(issue.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${issue.status === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {issue.status}
                            </span>
                            {/* Delete Button (Only for owner) */}
                            {(issue.user?._id === userInfo._id || issue.user === userInfo._id) && (
                                <button
                                    onClick={() => handleDelete(issue._id)}
                                    className="text-gray-400 hover:text-red-600 font-bold px-2"
                                    title="Delete Post"
                                >
                                    🗑️
                                </button>
                            )}
                        </div>
                    </div>

                    <h3 className="font-bold text-lg mb-1">{issue.title}</h3>
                    <p className="text-gray-600 mb-4 text-sm">{issue.description}</p>

                    {issue.beforeImage && (
                        <div className="relative group cursor-pointer bg-gray-50 rounded mb-4 border" onClick={() => onImageClick(issue.beforeImage)}>
                            <img
                                src={issue.beforeImage}
                                alt="Issue"
                                className="w-full max-h-96 object-contain rounded"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center pointer-events-none">
                                <span className="text-white opacity-0 group-hover:opacity-100 font-bold bg-black bg-opacity-50 px-3 py-1 rounded-full text-sm">🔍 View</span>
                            </div>
                        </div>
                    )}

                    {/* Interactions */}
                    <div className="border-t pt-2 flex items-center gap-4 text-gray-600 mb-4">
                        <button
                            onClick={() => handleLike(issue._id)}
                            className={`flex items-center gap-1 hover:text-red-500 ${issue.likes.includes(userInfo._id) ? 'text-red-500 font-bold' : ''}`}
                        >
                            ❤️ {issue.likes.length}
                        </button>
                        <span className="flex items-center gap-1">💬 {issue.comments.length} Comments</span>
                        <span className="text-xs ml-auto text-gray-400">Department: {issue.department}</span>
                    </div>

                    {/* Comments Section */}
                    <div className="bg-gray-50 p-2 rounded">
                        <div className="max-h-40 overflow-y-auto space-y-2 mb-2">
                            {issue.comments.map((comment, idx) => (
                                <div key={idx} className="text-sm">
                                    <span className="font-bold">{comment.user?.name}: </span>
                                    <span>{comment.text}</span>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={(e) => handleComment(e, issue._id)} className="flex gap-2">
                            <input type="text" name="comment" className="flex-1 border rounded px-2 py-1 text-sm bg-white" placeholder="Write a comment..." />
                            <button className="text-blue-600 text-sm font-bold">Post</button>
                        </form>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default UserDashboard;
