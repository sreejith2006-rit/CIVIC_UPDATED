import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet Marker Icon
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const AdminDashboard = () => {
    const [activeFolder, setActiveFolder] = useState(null); // 'Road', 'Water', etc.
    const [issues, setIssues] = useState([]);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [notices, setNotices] = useState([]); // Stub for management
    // Additional state for managers...

    const navigate = useNavigate();

    // Load issues when folder changes
    useEffect(() => {
        if (activeFolder) {
            fetchIssues(activeFolder);
        }
    }, [activeFolder]);

    const fetchIssues = async (dept) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const { data } = await axios.get(`http://localhost:5000/api/admin/issues/${dept}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIssues(data);
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401) navigate('/admin');
        }
    };

    const [activeView, setActiveView] = useState('complaints'); // 'complaints', 'notices'
    const [noticeForm, setNoticeForm] = useState({ title: '', content: '' });

    // Load notices when view changes to notices
    useEffect(() => {
        if (activeView === 'notices') {
            fetchNotices();
        }
    }, [activeView]);

    const fetchNotices = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/dashboard/data');
            setNotices(data.notices);
        } catch (error) {
            console.error("Error fetching notices", error);
        }
    };

    const handlePostNotice = async (e) => {
        e.preventDefault();
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await axios.post('http://localhost:5000/api/admin/notices', noticeForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Notice Posted!');
            setNoticeForm({ title: '', content: '' });
            fetchNotices();
        } catch (error) {
            alert('Failed to post notice');
        }
    };

    const handleDeleteNotice = async (id) => {
        if (!window.confirm('Delete this notice?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await axios.delete(`http://localhost:5000/api/admin/notices/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchNotices();
        } catch (error) {
            alert('Error deleting notice');
        }
    };

    const handleResolve = async (e) => {
        e.preventDefault();
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const formData = new FormData();
            formData.append('status', 'Resolved');
            formData.append('resolutionNotes', e.target.notes.value);
            if (e.target.afterImage.files[0]) {
                formData.append('afterImage', e.target.afterImage.files[0]);
            }

            await axios.put(`http://localhost:5000/api/admin/issues/${selectedIssue._id}/resolve`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            alert('Issue Resolved!');
            setSelectedIssue(null);
            fetchIssues(activeFolder);
        } catch (error) {
            alert('Error resolving issue');
        }
    };

    return (
        <div className="flex">
            {/* Sidebar Departments */}
            <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
                <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
                <h3 className="text-gray-400 text-sm uppercase mb-2">Departments</h3>
                <ul className="space-y-2">
                    {['Road', 'Water', 'Electricity', 'Garbage'].map(dept => (
                        <li key={dept}
                            className={`p-2 rounded cursor-pointer ${activeFolder === dept && activeView === 'complaints' ? 'bg-green-600' : 'hover:bg-gray-700'}`}
                            onClick={() => { setActiveFolder(dept); setActiveView('complaints'); setSelectedIssue(null); }}
                        >
                            📁 {dept}
                        </li>
                    ))}
                </ul>

                {/* Content Managers Links Stub */}
                <div className="mt-8 border-t border-gray-700 pt-4">
                    <h3 className="text-gray-400 text-sm uppercase mb-2">Content</h3>
                    <ul>
                        <li
                            className={`p-2 rounded cursor-pointer ${activeView === 'notices' ? 'bg-green-600' : 'hover:bg-gray-700'}`}
                            onClick={() => setActiveView('notices')}
                        >
                            📢 Notice Board
                        </li>
                        <li className="p-2 hover:bg-gray-700 cursor-pointer">🚨 Emergency Alerts</li>
                        <li
                            className={`p-2 rounded cursor-pointer ${activeView === 'ads' ? 'bg-green-600' : 'hover:bg-gray-700'}`}
                            onClick={() => setActiveView('ads')}
                        >
                            🏪 Advertisements
                        </li>
                    </ul>
                </div>
            </div>

            {/* Main View */}
            <div className="flex-1 p-8 bg-gray-100">

                {activeView === 'notices' ? (
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-2xl font-bold mb-6 text-green-800">Manage Notice Board</h2>

                        {/* Create Notice Form */}
                        <div className="bg-white p-6 rounded shadow mb-8">
                            <h3 className="font-bold mb-4">Post New Notice</h3>
                            <form onSubmit={handlePostNotice} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium">Title</label>
                                    <input
                                        type="text"
                                        className="w-full border p-2 rounded"
                                        value={noticeForm.title}
                                        onChange={e => setNoticeForm({ ...noticeForm, title: e.target.value })}
                                        required
                                        placeholder="e.g., Scheduled Power Cut"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Content</label>
                                    <textarea
                                        className="w-full border p-2 rounded h-24"
                                        value={noticeForm.content}
                                        onChange={e => setNoticeForm({ ...noticeForm, content: e.target.value })}
                                        required
                                        placeholder="Details regarding the notice..."
                                    ></textarea>
                                </div>
                                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded font-bold hover:bg-green-700">
                                    Post to User Dashboard
                                </button>
                            </form>
                        </div>

                        {/* Existing Notices List */}
                        <div className="bg-white p-6 rounded shadow">
                            <h3 className="font-bold mb-4">Active Notices</h3>
                            {notices.length === 0 ? <p className="text-gray-500">No active notices.</p> : (
                                <ul className="space-y-4">
                                    {notices.map(notice => (
                                        <li key={notice._id} className="border-b last:border-0 pb-4 flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-lg">{notice.title}</h4>
                                                <p className="text-gray-600 my-1">{notice.content}</p>
                                                <span className="text-xs text-gray-400">Posted: {new Date(notice.createdAt).toLocaleString()}</span>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteNotice(notice._id)}
                                                className="text-red-600 hover:text-red-800 text-sm font-bold border border-red-200 px-3 py-1 rounded bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                ) : activeView === 'ads' ? (
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-2xl font-bold mb-6 text-blue-800">Manage Advertisements</h2>
                        <AdManager />
                    </div>
                ) : !activeFolder ? (
                    <div className="text-center mt-20 text-gray-500">
                        <h2 className="text-3xl font-bold mb-2">Welcome Admin</h2>
                        <p>Select a department to view complaints or manage content.</p>
                    </div>
                ) : selectedIssue ? (
                    <div className="bg-white p-6 rounded shadow max-w-4xl">
                        <button onClick={() => setSelectedIssue(null)} className="mb-4 text-sm text-blue-600 hover:underline">← Back to {activeFolder}</button>
                        <h2 className="text-2xl font-bold mb-2">{selectedIssue.title}</h2>
                        <p className="text-gray-600 mb-4">{selectedIssue.description}</p>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <h4 className="font-bold mb-2">Before</h4>
                                <img src={selectedIssue.beforeImage} alt="Before" className="w-full h-64 object-cover rounded border" />
                            </div>
                            <div>
                                <h4 className="font-bold mb-2">Location</h4>
                                <div className="h-64 rounded overflow-hidden border">
                                    <MapContainer
                                        center={[selectedIssue.location.lat, selectedIssue.location.lng]}
                                        zoom={15}
                                        style={{ height: '100%', width: '100%' }}
                                    >
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <Marker position={[selectedIssue.location.lat, selectedIssue.location.lng]}>
                                            <Popup>{selectedIssue.address}</Popup>
                                        </Marker>
                                    </MapContainer>
                                </div>
                            </div>
                        </div>

                        {/* Resolved State: Show After Image */}
                        {selectedIssue.status === 'Resolved' && selectedIssue.afterImage && (
                            <div className="mb-6">
                                <h4 className="font-bold mb-2">Resolution Proof (After)</h4>
                                <img src={selectedIssue.afterImage} alt="After" className="w-full h-64 object-cover rounded border" />
                            </div>
                        )}

                        {/* Action Panel */}
                        {selectedIssue.status !== 'Resolved' && (
                            <form onSubmit={handleResolve} className="bg-green-50 p-4 rounded border border-green-200">
                                <h3 className="font-bold mb-4">Resolve Issue</h3>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium">Resolution Notes</label>
                                    <textarea name="notes" className="w-full border p-2 rounded" required></textarea>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium">After Image (Proof)</label>
                                    <input type="file" name="afterImage" className="w-full border p-2 rounded" required />
                                </div>
                                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded font-bold">Mark as Resolved</button>
                            </form>
                        )}
                    </div>
                ) : (
                    <div>
                        <h2 className="text-2xl font-bold mb-6 flex items-center">
                            <span className="mr-2">📁</span> {activeFolder} Complaints
                        </h2>
                        <div className="grid gap-4">
                            {issues.length === 0 ? <p>No issues found.</p> : issues.map(issue => (
                                <div key={issue._id} onClick={() => setSelectedIssue(issue)} className="bg-white p-4 rounded shadow hover:shadow-md cursor-pointer flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold">{issue.title}</h4>
                                        <p className="text-sm text-gray-500">{issue.complaintId} • {new Date(issue.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded text-xs font-bold ${issue.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                                        issue.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>{issue.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const AdManager = () => {
    const [ads, setAds] = useState([]);
    const [adForm, setAdForm] = useState({ shopName: '', description: '', phone: '', image: null });

    useEffect(() => {
        fetchAds();
    }, []);

    const fetchAds = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/dashboard/data');
            setAds(data.ads);
        } catch (error) {
            console.error("Error fetching ads", error);
        }
    };

    const handlePostAd = async (e) => {
        e.preventDefault();
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const formData = new FormData();
            formData.append('shopName', adForm.shopName);
            formData.append('description', adForm.description);
            formData.append('phone', adForm.phone);
            formData.append('image', adForm.image);

            await axios.post('http://localhost:5000/api/admin/ads', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            alert('Advertisement Posted!');
            setAdForm({ shopName: '', description: '', phone: '', image: null });
            fetchAds();
        } catch (error) {
            alert('Failed to post ad');
        }
    };

    const handleDeleteAd = async (id) => {
        if (!window.confirm('Delete this ad?')) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await axios.delete(`http://localhost:5000/api/admin/ads/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchAds();
        } catch (error) {
            alert('Error deleting ad');
        }
    };

    return (
        <div>
            {/* Create Ad Form */}
            <div className="bg-white p-6 rounded shadow mb-8">
                <h3 className="font-bold mb-4">Post New Advertisement</h3>
                <form onSubmit={handlePostAd} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Shop/Business Name</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded"
                                value={adForm.shopName}
                                onChange={e => setAdForm({ ...adForm, shopName: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Phone Number</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded"
                                value={adForm.phone}
                                onChange={e => setAdForm({ ...adForm, phone: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Description</label>
                        <textarea
                            className="w-full border p-2 rounded h-20"
                            value={adForm.description}
                            onChange={e => setAdForm({ ...adForm, description: e.target.value })}
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Ad Image (Banner)</label>
                        <input
                            type="file"
                            className="w-full border p-2 rounded"
                            onChange={e => setAdForm({ ...adForm, image: e.target.files[0] })}
                            accept="image/*"
                            required
                        />
                    </div>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700">
                        Post Advertisement
                    </button>
                </form>
            </div>

            {/* Existing Ads List */}
            <div className="bg-white p-6 rounded shadow">
                <h3 className="font-bold mb-4">Active Advertisements</h3>
                {ads.length === 0 ? <p className="text-gray-500">No active advertisements.</p> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {ads.map(ad => (
                            <div key={ad._id} className="border rounded p-4 flex gap-4">
                                <img src={ad.image} alt={ad.shopName} className="w-24 h-24 object-cover rounded" />
                                <div className="flex-1">
                                    <h4 className="font-bold">{ad.shopName}</h4>
                                    <p className="text-sm text-gray-600 line-clamp-2">{ad.description}</p>
                                    <p className="text-xs font-semibold mt-1">📞 {ad.phone}</p>
                                    <button
                                        onClick={() => handleDeleteAd(ad._id)}
                                        className="text-red-600 hover:text-red-800 text-xs font-bold mt-2"
                                    >
                                        Delete Ad
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
