import { Component } from 'react';
import { FaHistory, FaTrash } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { getWatchHistory, clearWatchHistory } from '../../services/api';
import { HistoryCard, SkeletonCard } from '../../components/VideoCard/VideoCard';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class WatchHistory extends Component {
    state = {
        videos: [],
        status: 'loading',
    };

    componentDidMount() {
        this.loadWatchHistory();
    }

    loadWatchHistory = async () => {
        const { state } = this.props.nxtStream;
        if (!state.token) {
            this.setState({ status: 'success', videos: [] });
            return;
        }

        this.setState({ status: 'loading' });
        try {
            const data = await getWatchHistory(state.token);
            const mapped = data.map(item => {
                const v = typeof item.video_data === 'string' ? JSON.parse(item.video_data) : item.video_data;
                return { ...v, watchedAt: item.watched_at };
            });
            this.setState({ videos: mapped, status: 'success' });
        } catch {
            this.setState({ status: 'failure' });
        }
    };

    handleClearHistory = async () => {
        const { state } = this.props.nxtStream;
        if (!state.token) return;

        if (window.confirm('Are you sure you want to clear your entire watch history?')) {
            try {
                await clearWatchHistory(state.token);
                this.setState({ videos: [] });
            } catch (err) {
                alert('Failed to clear history');
            }
        }
    };

    render() {
        const { videos, status } = this.state;

        return (
            <div className="page-content">
                <div className="section-header" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="section-icon"><FaHistory /></div>
                        <h1>Watch History</h1>
                    </div>
                    {videos.length > 0 && (
                        <button className="banner-btn" onClick={this.handleClearHistory} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', borderColor: '#f87171' }}>
                            <FaTrash size={14} /> Clear All
                        </button>
                    )}
                </div>

                {status === 'loading' && (
                    <div className="trending-list">
                        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} type="history" />)}
                    </div>
                )}

                {status === 'success' && videos.length > 0 && (
                    <div className="trending-list">
                        {videos.map((v, i) => <HistoryCard key={`${v.id}-${i}`} video={v} index={i} />)}
                    </div>
                )}

                {status === 'success' && videos.length === 0 && (
                    <motion.div
                        className="empty-state"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-no-saved-videos-img.png" alt="no history" />
                        <h2>No Watch History</h2>
                        <p>Videos you watch will appear here</p>
                    </motion.div>
                )}

                {status === 'failure' && (
                    <div className="empty-state">
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We couldn't load your watch history.</p>
                        <button className="retry-btn" onClick={this.loadWatchHistory}>Retry</button>
                    </div>
                )}
            </div>
        );
    }
}

export default withNxtStream(WatchHistory);
