const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, username, email, avatar_url, created_at FROM users WHERE id = $1',
            [req.user.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const savedCount = await pool.query(
            'SELECT COUNT(*) FROM saved_videos WHERE user_id = $1',
            [req.user.id]
        );
        const historyCount = await pool.query(
            'SELECT COUNT(*) FROM watch_history WHERE user_id = $1',
            [req.user.id]
        );

        res.json({
            ...result.rows[0],
            saved_count: parseInt(savedCount.rows[0].count),
            history_count: parseInt(historyCount.rows[0].count),
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET saved videos
router.get('/saved-videos', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT video_id, video_data, saved_at FROM saved_videos WHERE user_id = $1 ORDER BY saved_at DESC',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST save / unsave video
router.post('/saved-videos', authenticateToken, async (req, res) => {
    const { videoId, videoData } = req.body;
    try {
        const existing = await pool.query(
            'SELECT id FROM saved_videos WHERE user_id = $1 AND video_id = $2',
            [req.user.id, videoId]
        );

        if (existing.rows.length > 0) {
            await pool.query(
                'DELETE FROM saved_videos WHERE user_id = $1 AND video_id = $2',
                [req.user.id, videoId]
            );
            res.json({ message: 'Video removed from saved', saved: false });
        } else {
            await pool.query(
                'INSERT INTO saved_videos (user_id, video_id, video_data) VALUES ($1, $2, $3)',
                [req.user.id, videoId, JSON.stringify(videoData)]
            );
            res.json({ message: 'Video saved', saved: true });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET watch history
router.get('/watch-history', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT video_id, video_data, watched_at FROM watch_history WHERE user_id = $1 ORDER BY watched_at DESC LIMIT 50',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST add to watch history (with rearrange logic)
router.post('/watch-history', authenticateToken, async (req, res) => {
    const { videoId, videoData } = req.body;
    try {
        await pool.query(
            `INSERT INTO watch_history (user_id, video_id, video_data) 
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, video_id) 
             DO UPDATE SET watched_at = NOW()`,
            [req.user.id, videoId, JSON.stringify(videoData)]
        );
        res.json({ message: 'Added/rearranged in watch history' });
    } catch (error) {
        console.error('Watch History Critical Error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

// DELETE clear watch history
router.delete('/watch-history', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM watch_history WHERE user_id = $1', [req.user.id]);
        res.json({ message: 'Watch history cleared' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET all user reactions
router.get('/reactions', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT video_id, type FROM reactions WHERE user_id = $1',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST toggle reaction (LIKE / DISLIKE)
router.post('/reactions', authenticateToken, async (req, res) => {
    const { videoId, type } = req.body; // type can be 'LIKE', 'DISLIKE', or null (to remove)
    try {
        if (!type) {
            await pool.query(
                'DELETE FROM reactions WHERE user_id = $1 AND video_id = $2',
                [req.user.id, videoId]
            );
            return res.json({ message: 'Reaction removed', type: null });
        }

        const existing = await pool.query(
            'SELECT type FROM reactions WHERE user_id = $1 AND video_id = $2',
            [req.user.id, videoId]
        );

        if (existing.rows.length > 0) {
            if (existing.rows[0].type === type) {
                // Remove if same type (toggle)
                await pool.query(
                    'DELETE FROM reactions WHERE user_id = $1 AND video_id = $2',
                    [req.user.id, videoId]
                );
                res.json({ message: 'Reaction removed', type: null });
            } else {
                // Update to new type
                await pool.query(
                    'UPDATE reactions SET type = $1 WHERE user_id = $2 AND video_id = $3',
                    [type, req.user.id, videoId]
                );
                res.json({ message: 'Reaction updated', type });
            }
        } else {
            // Insert new
            await pool.query(
                'INSERT INTO reactions (user_id, video_id, type) VALUES ($1, $2, $3)',
                [req.user.id, videoId, type]
            );
            res.json({ message: 'Reaction added', type });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST update user theme
router.post('/theme', authenticateToken, async (req, res) => {
    const { theme } = req.body;
    try {
        await pool.query('UPDATE users SET theme = $1 WHERE id = $2', [theme, req.user.id]);
        res.json({ message: 'Theme updated successfully', theme });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
