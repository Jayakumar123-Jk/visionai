const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Demo login endpoint
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Demo authentication
        if (username === 'demo' && password === 'demo') {
            const token = jwt.sign(
                { id: 'demo-user-id', username: 'demo' }, 
                process.env.JWT_SECRET || 'demo-secret',
                { expiresIn: '24h' }
            );
            
            res.json({
                message: 'Login successful',
                token: token,
                user: { id: 'demo-user-id', username: 'demo' }
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials. Use username: demo, password: demo' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

module.exports = router;