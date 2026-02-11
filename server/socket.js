const setupSocket = (io) => {
    const videoViewers = {};
    let onlineUsers = 0;

    io.on('connection', (socket) => {
        onlineUsers++;
        io.emit('onlineCount', onlineUsers);

        socket.on('joinVideo', (videoId) => {
            socket.join(`video_${videoId}`);
            if (!videoViewers[videoId]) videoViewers[videoId] = 0;
            videoViewers[videoId]++;
            io.to(`video_${videoId}`).emit('viewerCount', {
                videoId,
                count: videoViewers[videoId],
            });
        });

        socket.on('leaveVideo', (videoId) => {
            socket.leave(`video_${videoId}`);
            if (videoViewers[videoId]) {
                videoViewers[videoId] = Math.max(0, videoViewers[videoId] - 1);
                io.to(`video_${videoId}`).emit('viewerCount', {
                    videoId,
                    count: videoViewers[videoId],
                });
            }
        });

        socket.on('disconnect', () => {
            onlineUsers = Math.max(0, onlineUsers - 1);
            io.emit('onlineCount', onlineUsers);

            for (const videoId in videoViewers) {
                if (socket.rooms && socket.rooms.has(`video_${videoId}`)) {
                    videoViewers[videoId] = Math.max(0, videoViewers[videoId] - 1);
                    io.to(`video_${videoId}`).emit('viewerCount', {
                        videoId,
                        count: videoViewers[videoId],
                    });
                }
            }
        });
    });
};

module.exports = { setupSocket };
