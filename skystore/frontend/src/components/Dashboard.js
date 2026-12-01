import React, { useState } from 'react';
import FileExplorer from './FileExplorer';
import FileUpload from './FileUpload';
import './Dashboard.css';

function Dashboard({ onLogout }) {  // Make sure it receives onLogout prop
    const [refreshKey, setRefreshKey] = useState(0);

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>🚀 SkyStore Cloud Storage</h1>
                <div className="header-actions">
                    <span>Welcome back, User!</span>
                    <button onClick={onLogout} className="logout-btn">
                        Logout
                    </button>
                </div>
            </header>

            <div className="dashboard-content">
                <div className="sidebar">
                    <FileUpload onUploadComplete={handleRefresh} />
                    <button onClick={handleRefresh} className="refresh-btn">
                        🔄 Refresh Files
                    </button>
                </div>

                <div className="main-content">
                    <FileExplorer key={refreshKey} />
                </div>
            </div>
        </div>
    );
}

export default Dashboard;