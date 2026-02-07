import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const IssueForm = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [department, setDepartment] = useState('Road');
    const [image, setImage] = useState(null);
    const [location, setLocation] = useState({ lat: 28.6139, lng: 77.2090 }); // Default: New Delhi
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Auto GPS
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
            }, (error) => {
                console.error("Error getting location", error);
            });
        }
    }, [navigate]);

    // Map Click Handler
    function LocationMarker() {
        const map = useMapEvents({
            click(e) {
                setLocation(e.latlng);
            },
        });
        return location ? <Marker position={location} /> : null;
    }

    // Auto-center map when location updates from Search/GPS
    function Recenter({ lat, lng }) {
        const map = useMap();
        useEffect(() => {
            map.setView([lat, lng], 15);
        }, [lat, lng]);
        return null;
    }

    const handleSearch = async () => {
        if (!address) return;
        try {
            const { data } = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${address}`);
            if (data && data.length > 0) {
                const { lat, lon } = data[0];
                setLocation({ lat: parseFloat(lat), lng: parseFloat(lon) });
            } else {
                alert('Location not found');
            }
        } catch (error) {
            console.error(error);
            alert('Error searching location');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!window.confirm("⚠️ Ensure this issue is genuine. False reporting will result in permanent ban.\n\nProceed to submit?")) {
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('department', department);
        formData.append('lat', location.lat);
        formData.append('lng', location.lng);
        formData.append('address', address);
        if (image) formData.append('image', image);

        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await axios.post('http://localhost:5000/api/issues', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            alert('Issue Submitted Successfully!');
            navigate('/dashboard');
        } catch (error) {
            alert('Submission Failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-green-700">Submit Civic Issue</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium">Issue Title</label>
                    <input type="text" className="w-full border p-2 rounded" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>

                <div>
                    <label className="block text-sm font-medium">Description</label>
                    <textarea className="w-full border p-2 rounded h-24" value={description} onChange={e => setDescription(e.target.value)} required></textarea>
                </div>

                <div>
                    <label className="block text-sm font-medium">Department</label>
                    <select className="w-full border p-2 rounded" value={department} onChange={e => setDepartment(e.target.value)}>
                        <option>Road</option>
                        <option>Water</option>
                        <option>Electricity</option>
                        <option>Garbage</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium">Before Image (Evidence)</label>
                    <input type="file" className="w-full border p-2 rounded" onChange={e => setImage(e.target.files[0])} accept="image/*" required />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Location Address</label>
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            className="flex-1 border p-2 rounded"
                            placeholder="Type address (e.g., MG Road, Bangalore)"
                            value={address}
                            onChange={e => setAddress(e.target.value)}
                        />
                        <button type="button" onClick={handleSearch} className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700">
                            Search on Map
                        </button>
                    </div>

                    <div className="h-64 border rounded relative z-0">
                        <MapContainer center={location} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <LocationMarker />
                            <Recenter lat={location.lat} lng={location.lng} />
                        </MapContainer>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
                        <span className="ml-2 text-green-600">(You can also click on the map to fine-tune)</span>
                    </p>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button type="button" onClick={() => navigate('/dashboard')} className="px-4 py-2 border rounded hover:bg-gray-100">Cancel</button>
                    <button type="submit" disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-bold">
                        {loading ? 'Submitting...' : 'Proceed'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default IssueForm;
