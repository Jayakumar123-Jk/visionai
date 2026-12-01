const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const crypto = require('crypto');

// In-memory storage for shares (use database in production)
let shares = [];

// Generate share link
router.post('/share', auth, async (req, res) => {
    try {
        const { fileId, permission, expiresIn } = req.body;
        const user = req.user;
        
        const shareToken = crypto.randomBytes(16).toString('hex');
        const expiresAt = new Date(Date.now() + (expiresIn || 7 * 24 * 60 * 60 * 1000)); // Default 7 days
        
        const share = {
            id: shareToken,
            fileId: fileId,
            ownerId: user.id,
            permission: permission || 'view',
            expiresAt: expiresAt,
            createdAt: new Date(),
            accessCount: 0
        };
        
        shares.push(share);
        
        res.json({
            message: 'Share link created successfully',
            shareUrl: `http://localhost:3000/share/${shareToken}`,
            shareToken: shareToken,
            expiresAt: expiresAt
        });
        
    } catch (error) {
        console.error('Share creation error:', error);
        res.status(500).json({ error: 'Share creation failed' });
    }
});

// Access shared file
router.get('/access/:shareToken', async (req, res) => {
    try {
        const { shareToken } = req.params;
        const share = shares.find(s => s.id === shareToken);
        
        if (!share) {
            return res.status(404).json({ error: 'Share link not found or expired' });
        }
        
        if (new Date() > share.expiresAt) {
            return res.status(410).json({ error: 'Share link has expired' });
        }
        
        share.accessCount++;
        
        // Return file info
        res.json({
            message: 'Share access granted',
            file: {
                id: share.fileId,
                name: 'Shared File', // You would fetch actual file name from your storage
                permission: share.permission
            },
            accessCount: share.accessCount
        });
        
    } catch (error) {
        console.error('Share access error:', error);
        res.status(500).json({ error: 'Share access failed' });
    }
});

// Get all shares for a user
router.get('/my-shares', auth, async (req, res) => {
    try {
        const user = req.user;
        const userShares = shares.filter(share => share.ownerId === user.id);
        
        res.json({
            shares: userShares
        });
    } catch (error) {
        console.error('Get shares error:', error);
        res.status(500).json({ error: 'Failed to get shares' });
    }
});

// Delete a share
router.delete('/:shareToken', auth, async (req, res) => {
    try {
        const { shareToken } = req.params;
        const user = req.user;
        
        const shareIndex = shares.findIndex(share => share.id === shareToken && share.ownerId === user.id);
        
        if (shareIndex === -1) {
            return res.status(404).json({ error: 'Share not found' });
        }
        
        shares.splice(shareIndex, 1);
        
        res.json({
            message: 'Share deleted successfully'
        });
    } catch (error) {
        console.error('Delete share error:', error);
        res.status(500).json({ error: 'Failed to delete share' });
    }
});

module.exports = router;