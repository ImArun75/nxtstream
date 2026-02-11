import { Component } from 'react';
import ReactPlayer from 'react-player';
import { AiFillLike, AiFillDislike } from 'react-icons/ai';
import { RiMenuAddLine } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import {
    fetchVideoDetails,
    toggleSaveVideo,
    addToWatchHistory,
    toggleReaction
} from '../../services/api';
import { withVideoViewers } from '../../hooks/useSocket'; // Need to create this HOC too
import { withNxtStream } from '../../context/NxtStreamContext';
import { withRouter } from '../../utils/withRouter';
import '../Pages.css';

class VideoPlayer extends Component {
    state = {
        video: null,
        status: 'loading',
    };

    componentDidMount() {
        this.loadVideo();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.router.params.id !== this.props.router.params.id) {
            this.loadVideo();
        }
    }

    loadVideo = async () => {
        const { id } = this.props.router.params;
        const { state } = this.props.nxtStream;

        this.setState({ status: 'loading' });
        try {
            const data = await fetchVideoDetails(id);
            console.warn('NxtStream Debug - Video URL:', data.videoUrl);
            this.setState({ video: data, status: 'success' });

            if (state.token) {
                addToWatchHistory(state.token, id, data).catch(() => { });
            }
        } catch (err) {
            console.error('Video fetch error:', err);
            this.setState({ status: 'failure' });
        }
    };

    handleSave = async () => {
        const { id } = this.props.router.params;
        const { state, dispatch } = this.props.nxtStream;
        const { video } = this.state;

        dispatch({ type: 'TOGGLE_SAVED', payload: id });
        if (state.token && video) {
            toggleSaveVideo(state.token, id, video).catch(() => { });
        }
    };

    handleReaction = async (type) => {
        const { id } = this.props.router.params;
        const { state, dispatch } = this.props.nxtStream;
        const currentReaction = state.reactions[id] || '';

        const nextType = currentReaction === type ? null : type;
        dispatch({ type: 'UPDATE_REACTION', payload: { videoId: id, type: nextType } });
        if (state.token) toggleReaction(state.token, id, nextType).catch(() => { });
    };

    render() {
        const { id } = this.props.router.params;
        const { state } = this.props.nxtStream;
        const { video, status } = this.state;
        const { viewerCount } = this.props; // Provided by withVideoViewers HOC

        const isSaved = state.savedVideoIds.has(id);
        const reaction = state.reactions[id] || '';

        const failureImg = state.theme === 'dark'
            ? 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-dark-theme-img.png'
            : 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-light-theme-img.png';

        if (status === 'loading') {
            return (
                <div className="page-content">
                    <div className="page-loader"><div className="spinner" /></div>
                </div>
            );
        }

        if (status === 'failure' || !video) {
            return (
                <div className="page-content">
                    <div className="empty-state">
                        <img src={failureImg} alt="failure" />
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We are having some trouble. Please try again.</p>
                        <button className="retry-btn" onClick={this.loadVideo}>Retry</button>
                    </div>
                </div>
            );
        }

        let timeAgo = '';
        try {
            let dist = formatDistanceToNow(new Date(video.publishedAt), { includeSeconds: true });
            dist = dist.replace(/(over|almost|about|less than|more than)/gi, '').trim();
            timeAgo = `${dist} ago`;
        } catch { }

        return (
            <motion.div
                className="page-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
            >
                <div className="player-container">
                    <div className="player-wrapper" style={{ position: 'relative', paddingTop: '56.25%' }}>
                        <ReactPlayer
                            url={video.videoUrl}
                            controls
                            playing={true}
                            width="100%"
                            height="100%"
                            style={{ position: 'absolute', top: 0, left: 0 }}
                            onError={(e) => console.error('ReactPlayer Error:', e)}
                        />
                    </div>

                    <div className="video-info">
                        <h1 className="video-title">{video.title}</h1>

                        <div className="video-meta-row">
                            <div className="video-stats">
                                <span>{video.viewCount} views</span>
                                <span className="dot" />
                                <span>{timeAgo}</span>
                                {viewerCount > 0 && (
                                    <>
                                        <span className="dot" />
                                        <div className="live-badge">
                                            <span className="live-dot" />
                                            {viewerCount} watching now
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="action-buttons">
                                <button
                                    className={`action-btn ${reaction === 'LIKE' ? 'active' : ''}`}
                                    onClick={() => this.handleReaction('LIKE')}
                                >
                                    <AiFillLike size={18} /> Like
                                </button>
                                <button
                                    className={`action-btn ${reaction === 'DISLIKE' ? 'active' : ''}`}
                                    onClick={() => this.handleReaction('DISLIKE')}
                                >
                                    <AiFillDislike size={18} /> Dislike
                                </button>
                                <button
                                    className={`action-btn ${isSaved ? 'active' : ''}`}
                                    onClick={this.handleSave}
                                >
                                    <RiMenuAddLine size={18} /> {isSaved ? 'Saved' : 'Save'}
                                </button>
                            </div>
                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0 0 16px' }} />

                        <div className="channel-section">
                            <img src={video.channel.profileImageUrl} alt={video.channel.name} />
                            <div className="channel-info">
                                <h3>{video.channel.name}</h3>
                                <p className="sub-count">{video.channel.subscriberCount} subscribers</p>
                                <p className="description">{video.description}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }
}

// Wrapping with multiple HOCs
const VideoPlayerWithContext = withNxtStream(VideoPlayer);
const VideoPlayerWithRouter = withRouter(VideoPlayerWithContext);
export default withVideoViewers(VideoPlayerWithRouter);
