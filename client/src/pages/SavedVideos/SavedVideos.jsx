import { Component } from 'react';
import { RiMenuAddLine } from 'react-icons/ri';
import { motion } from 'framer-motion';
import { getSavedVideos } from '../../services/api';
import { VideoCard, SkeletonCard } from '../../components/VideoCard/VideoCard';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class SavedVideos extends Component {
    state = {
        videos: [],
        status: 'loading',
    };

    componentDidMount() {
        this.loadSavedVideos();
    }

    loadSavedVideos = async () => {
        const { state } = this.props.nxtStream;
        if (!state.token) {
            this.setState({ status: 'success', videos: [] });
            return;
        }

        this.setState({ status: 'loading' });
        try {
            const data = await getSavedVideos(state.token);
            const mapped = data.map(item => {
                const v = typeof item.video_data === 'string' ? JSON.parse(item.video_data) : item.video_data;
                return { ...v, savedAt: item.saved_at };
            });
            this.setState({ videos: mapped, status: 'success' });
        } catch {
            this.setState({ status: 'failure' });
        }
    };

    render() {
        const { videos, status } = this.state;

        return (
            <div className="page-content">
                <div className="section-header">
                    <div className="section-icon"><RiMenuAddLine /></div>
                    <h1>Saved Videos</h1>
                </div>

                {status === 'loading' && (
                    <div className="video-grid">
                        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {status === 'success' && videos.length > 0 && (
                    <div className="video-grid">
                        {videos.map((v, i) => <VideoCard key={v.id} video={v} index={i} />)}
                    </div>
                )}

                {status === 'success' && videos.length === 0 && (
                    <motion.div
                        className="empty-state"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-no-saved-videos-img.png" alt="no saved videos" />
                        <h2>No Saved Videos Found</h2>
                        <p>Save your videos by clicking the save button on any video</p>
                    </motion.div>
                )}

                {status === 'failure' && (
                    <div className="empty-state">
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We couldn't load your saved videos. Please try again.</p>
                        <button className="retry-btn" onClick={this.loadSavedVideos}>Retry</button>
                    </div>
                )}
            </div>
        );
    }
}

export default withNxtStream(SavedVideos);
