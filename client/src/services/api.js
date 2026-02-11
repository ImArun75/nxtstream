const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3005/api';
const CCBP_TOKEN = import.meta.env.VITE_CCBP_TOKEN;

// ---- Auth API (our PostgreSQL backend) ----
export async function registerUser(username, email, password) {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
}

export async function loginUser(username, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
}

// ---- User API (our PostgreSQL backend) ----
function authHeaders(token) {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
    };
}

export async function getProfile(token) {
    const res = await fetch(`${API_URL}/user/profile`, { headers: authHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
}

export async function getSavedVideos(token) {
    const res = await fetch(`${API_URL}/user/saved-videos`, { headers: authHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch saved videos');
    return res.json();
}

export async function toggleSaveVideo(token, videoId, videoData) {
    const res = await fetch(`${API_URL}/user/saved-videos`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ videoId, videoData }),
    });
    if (!res.ok) throw new Error('Failed to toggle save');
    return res.json();
}

export async function getWatchHistory(token) {
    const res = await fetch(`${API_URL}/user/watch-history`, { headers: authHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch watch history');
    return res.json();
}

export async function addToWatchHistory(token, videoId, videoData) {
    const res = await fetch(`${API_URL}/user/watch-history`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ videoId, videoData }),
    });
    if (!res.ok) throw new Error('Failed to add to history');
    return res.json();
}

export async function clearWatchHistory(token) {
    const res = await fetch(`${API_URL}/user/watch-history`, {
        method: 'DELETE',
        headers: authHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to clear history');
    return res.json();
}

export async function getUserReactions(token) {
    const res = await fetch(`${API_URL}/user/reactions`, { headers: authHeaders(token) });
    if (!res.ok) throw new Error('Failed to fetch reactions');
    return res.json();
}

export async function toggleReaction(token, videoId, type) {
    const res = await fetch(`${API_URL}/user/reactions`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ videoId, type }),
    });
    if (!res.ok) throw new Error('Failed to toggle reaction');
    return res.json();
}

export async function updateUserTheme(token, theme) {
    const res = await fetch(`${API_URL}/user/theme`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ theme }),
    });
    if (!res.ok) throw new Error('Failed to update theme');
    return res.json();
}

// ---- CCBP Video APIs (hardcoded token) ----
const ccbpHeaders = {
    Authorization: `Bearer ${CCBP_TOKEN}`,
};

export async function fetchHomeVideos(searchQuery = '') {
    const res = await fetch(
        `https://apis.ccbp.in/videos/all?search=${searchQuery}`,
        { headers: ccbpHeaders }
    );
    if (!res.ok) throw new Error('Failed to fetch videos');
    const data = await res.json();
    return data.videos.map(v => ({
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnail_url,
        channel: {
            name: v.channel.name,
            profileImageUrl: v.channel.profile_image_url,
        },
        viewCount: v.view_count,
        publishedAt: v.published_at,
    }));
}

export async function fetchTrendingVideos() {
    const res = await fetch('https://apis.ccbp.in/videos/trending', { headers: ccbpHeaders });
    if (!res.ok) throw new Error('Failed to fetch trending');
    const data = await res.json();
    return data.videos.map(v => ({
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnail_url,
        channel: {
            name: v.channel.name,
            profileImageUrl: v.channel.profile_image_url,
        },
        viewCount: v.view_count,
        publishedAt: v.published_at,
    }));
}

export async function fetchGamingVideos() {
    const res = await fetch('https://apis.ccbp.in/videos/gaming', { headers: ccbpHeaders });
    if (!res.ok) throw new Error('Failed to fetch gaming');
    const data = await res.json();
    return data.videos.map(v => ({
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnail_url,
        viewCount: v.view_count,
    }));
}

export async function fetchVideoDetails(id) {
    const res = await fetch(`https://apis.ccbp.in/videos/${id}`, { headers: ccbpHeaders });
    if (!res.ok) throw new Error('Failed to fetch video details');
    const data = await res.json();
    const v = data.video_details;
    return {
        id: v.id,
        title: v.title,
        videoUrl: v.video_url,
        thumbnailUrl: v.thumbnail_url,
        channel: {
            name: v.channel.name,
            profileImageUrl: v.channel.profile_image_url,
            subscriberCount: v.channel.subscriber_count,
        },
        viewCount: v.view_count,
        publishedAt: v.published_at,
        description: v.description,
    };
}
