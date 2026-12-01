import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { showError, showSuccess } from '../utils/errorHandler';
import './ShareAccess.css';

function ShareAccess() {
    const { shareToken } = useParams();
    const [shareInfo, setShareInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const accessShare = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/sharing/access/${shareToken}`);
                setShareInfo(response.data);
            } catch (error) {
                showError(error, 'Failed to access shared file');
            } finally {
                setLoading(false);
            }
        };

        accessShare();
    }, [shareToken]);

    const handleDownload = async () => {
        try {
            setDownloading(true);
            // Implement download logic for shared files
            showSuccess('Download started!');
        } catch (error) {
            showError(error, 'Download failed');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading shared file...</div>;
    }

    if (!shareInfo) {
        return <div className="error">Share link not found or expired</div>;
    }

    return (
        <div className="share-access">
            <div className="share-container">
                <h1>🔗 Shared File</h1>
                <div className="share-info">
                    <h2>{shareInfo.file.name}</h2>
                    <p><strong>Permission:</strong> {shareInfo.file.permission}</p>
                    <p><strong>Access Count:</strong> {shareInfo.accessCount}</p>
                    
                    <button 
                        onClick={handleDownload}
                        disabled={downloading}
                        className="download-shared-btn"
                    >
                        {downloading ? 'Downloading...' : '⬇️ Download File'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ShareAccess;