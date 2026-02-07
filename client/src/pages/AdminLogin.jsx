import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Allow login with either username or email as per prompt "username: admin" but also "email: admin@gmail.com"
            // The backend check allows OR. We can send both or just handle UI to accept one.
            // Prompt says specific credentials. I'll provide fields for Username/Email and Password.
            // Actually prompt user: "username: admin, email: admin@gmail.com".
            // I'll put all fields or just Username/Email.
            // Simplest: Username OR Email field. But separate fields is safer if user explicitly enters both.

            const payload = { password };
            if (email.includes('@')) payload.email = email;
            else payload.username = email; // Reuse email field for username, or separate.

            // Let's stick to separate fields to be precise or just strict hardcoded check.
            // Backend: (username === 'admin' || email === 'admin@gmail.com')

            const { data } = await axios.post('http://localhost:5000/api/auth/admin/login', payload);

            localStorage.setItem('userInfo', JSON.stringify({ ...data, isAdmin: true }));
            // setUser(data); // If I passed setUser prop. I didn't in Router.
            // Ideally I should update global state. For now, reload or just navigate.
            // App.js checks localStorage on mount. But navigate won't re-trigger it unless I call setUser.
            // I should pass setUser to AdminLogin too or use Context.
            // For now, I'll force reload strictly or just assume simple flow.
            // Better: pass setUser.
            window.location.href = '/admin/dashboard';
        } catch (err) {
            setError(err.response?.data?.message || 'Admin Login failed');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow-lg border-t-4 border-red-600">
            <h2 className="text-2xl font-bold mb-4 text-center text-red-700">Admin Portal</h2>
            {error && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-sm font-medium">Username or Email</label>
                    <input type="text" className="w-full border p-2 rounded" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin or admin@gmail.com" required />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium">Password</label>
                    <input type="password" className="w-full border p-2 rounded" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700">Secure Login</button>
            </form>
        </div>
    );
};

export default AdminLogin;
