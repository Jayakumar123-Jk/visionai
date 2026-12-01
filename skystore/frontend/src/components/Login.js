import React, { useState } from 'react';
import axios from 'axios';
import { setToken } from '../utils/auth';
import './Login.css';

function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        
        if (!username || !password) {
            setError('Please enter both username and password');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username,
                password
            });

            // Save token and notify parent
            setToken(response.data.token);
            onLogin();
            
        } catch (error) {
            console.error('Login error:', error);
            setError(error.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-header">
                    <h1>🚀 SkyStore</h1>
                    <p>Secure Cloud Storage</p>
                </div>

                <form onSubmit={handleLogin} className="login-form">
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}
                    
                    <button type="submit" disabled={loading} className="login-btn">
                        {loading ? 'Logging in...' : 'Login to SkyStore'}
                    </button>
                </form>
                
                <div className="demo-credentials">
                    <h4>Demo Credentials:</h4>
                    <p><strong>Username:</strong> demo</p>
                    <p><strong>Password:</strong> demo</p>
                </div>
            </div>
        </div>
    );
}

export default Login;