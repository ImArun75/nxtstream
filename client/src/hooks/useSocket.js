import { createElement, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useNxtStream } from '../context/NxtStreamContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3005';

export function useSocket() {
    const socketRef = useRef(null);
    const { dispatch } = useNxtStream();

    useEffect(() => {
        socketRef.current = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

        socketRef.current.on('onlineCount', (count) => {
            dispatch({ type: 'SET_ONLINE_COUNT', payload: count });
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [dispatch]);

    return socketRef;
}

export function useVideoViewers(videoId) {
    const [viewerCount, setViewerCount] = useState(0);
    const socketRef = useRef(null);

    useEffect(() => {
        if (!videoId) return;

        socketRef.current = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

        socketRef.current.emit('joinVideo', videoId);

        socketRef.current.on('viewerCount', (data) => {
            if (data.videoId === videoId) {
                setViewerCount(data.count);
            }
        });

        return () => {
            socketRef.current?.emit('leaveVideo', videoId);
            socketRef.current?.disconnect();
        };
    }, [videoId]);

    return viewerCount;
}

// HOC for global socket connection
export function withSocket(Component) {
    return function WrappedComponent(props) {
        useSocket();
        return createElement(Component, props);
    };
}

// HOC for video viewer counts
export function withVideoViewers(Component) {
    return function WrappedComponent(props) {
        // Assume ID is passed via router params in props
        const videoId = props.router?.params?.id;
        const viewerCount = useVideoViewers(videoId);
        return createElement(Component, { ...props, viewerCount });
    };
}
