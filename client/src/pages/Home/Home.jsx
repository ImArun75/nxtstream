import { Component } from 'react';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchHomeVideos } from '../../services/api';
import { VideoCard, SkeletonCard } from '../../components/VideoCard/VideoCard';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class Home extends Component {
    state = {
        videos: [],
        searchInput: '',
        status: 'loading',
        showBanner: true,
    };

    componentDidMount() {
        this.loadVideos();
    }

    loadVideos = async (query = '') => {
        this.setState({ status: 'loading' });
        try {
            const data = await fetchHomeVideos(query);
            this.setState({ videos: data, status: 'success' });
        } catch {
            this.setState({ status: 'failure' });
        }
    };

    handleSearch = () => {
        this.loadVideos(this.state.searchInput);
    };

    handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            this.handleSearch();
        }
    };

    render() {
        const { state: appState } = this.props.nxtStream;
        const { videos, searchInput, status, showBanner } = this.state;

        const failureImg = appState.theme === 'dark'
            ? 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-dark-theme-img.png'
            : 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-light-theme-img.png';

        return (
            <div className="page-content">
                <AnimatePresence>
                    {showBanner && (
                        <motion.div
                            className="home-banner"
                            initial={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0, padding: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="banner-content">
                                <h2>🎬 NxtStream Premium</h2>
                                <p>Get unlimited access to trending and gaming content</p>
                                <button className="banner-btn">GET IT NOW</button>
                            </div>
                            <button className="banner-close" onClick={() => this.setState({ showBanner: false })}>
                                <FaTimes />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="search-container">
                    <input
                        className="search-input"
                        type="search"
                        placeholder="Search videos..."
                        value={searchInput}
                        onChange={(e) => this.setState({ searchInput: e.target.value })}
                        onKeyDown={this.handleKeyDown}
                    />
                    <button className="search-btn" onClick={this.handleSearch}>
                        <FaSearch />
                    </button>
                </div>

                {status === 'loading' && (
                    <div className="video-grid">
                        {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {status === 'success' && videos.length > 0 && (
                    <div className="video-grid">
                        {videos.map((v, i) => <VideoCard key={v.id} video={v} index={i} />)}
                    </div>
                )}

                {status === 'success' && videos.length === 0 && (
                    <div className="empty-state">
                        <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-no-search-results-img.png" alt="no videos" />
                        <h2>No Search Results Found</h2>
                        <p>Try different keywords or remove search filter</p>
                        <button className="retry-btn" onClick={() => this.loadVideos()}>Retry</button>
                    </div>
                )}

                {status === 'failure' && (
                    <div className="empty-state">
                        <img src={failureImg} alt="failure" />
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We are having some trouble completing your request. Please try again.</p>
                        <button className="retry-btn" onClick={() => this.loadVideos()}>Retry</button>
                    </div>
                )}
            </div>
        );
    }
}

export default withNxtStream(Home);
