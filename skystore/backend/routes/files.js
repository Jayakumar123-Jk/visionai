const express = require('express');
const router = express.Router();
const multer = require('multer');
const AWS = require('aws-sdk');
const auth = require('../middleware/auth');

// Configure AWS
AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

const s3 = new AWS.S3();
const upload = multer({ storage: multer.memoryStorage() });

// In-memory storage for files (replace with database later)
let fileStorage = [];

// Debug endpoint to check files
router.get('/debug-structure', auth, async (req, res) => {
    try {
        const user = req.user;
        const userFiles = fileStorage.filter(file => file.userId === user.id);
        
        console.log('🔍 DEBUG - User files:', userFiles);
        
        res.json({
            message: 'Debug info logged to console',
            fileCount: userFiles.length,
            files: userFiles
        });
    } catch (error) {
        console.error('Debug error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Upload file route - FIXED S3 UPLOAD
router.post('/upload', auth, upload.single('file'), async (req, res) => {
    try {
        console.log('📤 Upload request received');
        console.log('📁 File details:', req.file);
        console.log('📝 Body details:', req.body);

        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const user = req.user;
        const fileName = req.body.fileName || req.file.originalname;
        const isProtected = req.body.isProtected === 'true';
        const password = req.body.password;
        
        // Create S3 key with folder structure: users/user-id/filename
        const fileKey = `users/${user.id}/${Date.now()}-${fileName}`;
        
        console.log('📍 S3 Upload Details:');
        console.log('  - Bucket: skystore-files00');
        console.log('  - Key:', fileKey);
        console.log('  - File size:', req.file.size, 'bytes');

        // Upload to S3 - FIXED: Using direct bucket name
        const s3Params = {
            Bucket: "skystore-files00",  // ✅ Direct bucket name
            Key: fileKey,
            Body: req.file.buffer,
            ContentType: req.file.mimetype,
            Metadata: {
                'uploaded-by': user.id,
                'original-filename': req.file.originalname,
                'upload-time': new Date().toISOString()
            }
        };

        console.log('🚀 Starting S3 upload...');
        const s3Result = await s3.upload(s3Params).promise();
        console.log('✅ S3 upload successful!');
        console.log('   Location:', s3Result.Location);
        console.log('   Key:', s3Result.Key);

        // Create file data for storage
        const fileData = {
            id: Date.now().toString(),
            userId: user.id,
            name: fileName,
            originalName: req.file.originalname,
            s3Key: fileKey,
            s3Url: s3Result.Location,
            size: req.file.size,
            mimeType: req.file.mimetype,
            isProtected: isProtected,
            password: isProtected ? password : null,
            uploadedAt: new Date(),
            s3Bucket: "skystore-files00"
        };

        // Store in memory
        fileStorage.push(fileData);
        console.log('💾 File metadata stored in memory');

        res.json({ 
            message: 'File uploaded successfully to S3!', 
            file: fileData,
            s3Info: {
                bucket: "skystore-files00",
                key: fileKey,
                location: s3Result.Location
            }
        });

    } catch (error) {
        console.error('❌ Upload error:', error);
        console.error('Error details:', error.message);
        
        // More detailed error info
        if (error.code === 'NoSuchBucket') {
            res.status(500).json({ error: 'S3 bucket does not exist: skystore-files00' });
        } else if (error.code === 'AccessDenied') {
            res.status(500).json({ error: 'AWS access denied. Check your credentials.' });
        } else if (error.code === 'InvalidAccessKeyId') {
            res.status(500).json({ error: 'Invalid AWS access key.' });
        } else {
            res.status(500).json({ error: 'Upload failed: ' + error.message });
        }
    }
});

// Get user's files
router.get('/my-files', auth, async (req, res) => {
    try {
        const user = req.user;
        const userFiles = fileStorage.filter(file => file.userId === user.id);
        
        console.log(`📁 Returning ${userFiles.length} files for user: ${user.id}`);
        
        res.json({
            files: userFiles,
            folders: [] // No folders for now
        });
    } catch (error) {
        console.error('❌ Error fetching files:', error);
        res.status(500).json({ error: 'Failed to fetch files' });
    }
});

// Get folder contents (simplified)
router.get('/folders/:folderId/contents', auth, async (req, res) => {
    try {
        const user = req.user;
        const userFiles = fileStorage.filter(file => file.userId === user.id);
        
        res.json({
            files: userFiles,
            subfolders: []
        });
    } catch (error) {
        console.error('❌ Error fetching folder contents:', error);
        res.status(500).json({ error: 'Failed to fetch folder contents' });
    }
});

// Download file
router.get('/download/:fileId', auth, async (req, res) => {
    try {
        const { fileId } = req.params;
        const user = req.user;
        
        const file = fileStorage.find(f => f.id === fileId && f.userId === user.id);
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        // Generate presigned URL for download
        const params = {
            Bucket: "skystore-files00",
            Key: file.s3Key,
            Expires: 300 // 5 minutes
        };

        const downloadUrl = s3.getSignedUrl('getObject', params);
        
        res.json({
            message: 'Download URL generated',
            downloadUrl: downloadUrl,
            file: file
        });
        
    } catch (error) {
        console.error('❌ Download error:', error);
        res.status(500).json({ error: 'Download failed: ' + error.message });
    }
});

// Delete file
router.delete('/:fileId', auth, async (req, res) => {
    try {
        const { fileId } = req.params;
        const user = req.user;

        const fileIndex = fileStorage.findIndex(f => f.id === fileId && f.userId === user.id);
        if (fileIndex === -1) {
            return res.status(404).json({ error: 'File not found' });
        }

        const file = fileStorage[fileIndex];

        // Delete from S3
        console.log('🗑️ Deleting from S3:', file.s3Key);
        await s3.deleteObject({
            Bucket: "skystore-files00",
            Key: file.s3Key
        }).promise();

        // Delete from memory
        fileStorage.splice(fileIndex, 1);
        console.log('✅ File deleted successfully');

        res.json({ 
            message: 'File deleted successfully',
            deletedFile: file
        });
    } catch (error) {
        console.error('❌ Delete error:', error);
        res.status(500).json({ error: 'Delete failed: ' + error.message });
    }
});

// Get file info
router.get('/:fileId', auth, async (req, res) => {
    try {
        const { fileId } = req.params;
        const user = req.user;
        
        const file = fileStorage.find(f => f.id === fileId && f.userId === user.id);
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.json({ file });
    } catch (error) {
        console.error('❌ File info error:', error);
        res.status(500).json({ error: 'Failed to get file info' });
    }
});

module.exports = router;