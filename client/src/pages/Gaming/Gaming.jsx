import { Component } from 'react';
import { SiYoutubegaming } from 'react-icons/si';
import { fetchGamingVideos } from '../../services/api';
import { GamingCard, SkeletonCard } from '../../components/VideoCard/VideoCard';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class Gaming extends Component {
    state = {
        videos: [],
        status: 'loading',
    };

    componentDidMount() {
        this.loadGaming();
    }

    loadGaming = async () => {
        this.setState({ status: 'loading' });
        try {
            const data = await fetchGamingVideos();
            this.setState({ videos: data, status: 'success' });
        } catch {
            this.setState({ status: 'failure' });
        }
    };

    render() {
        const { state: appState } = this.props.nxtStream;
        const { videos, status } = this.state;

        const failureImg = appState.theme === 'dark'
            ? 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-dark-theme-img.png'
            : 'https://assets.ccbp.in/frontend/react-js/nxt-watch-failure-view-light-theme-img.png';

        return (
            <div className="page-content">
                <div className="section-header">
                    <div className="section-icon"><SiYoutubegaming /></div>
                    <h1>Gaming</h1>
                </div>

                {status === 'loading' && (
                    <div className="gaming-grid">
                        {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} type="gaming" />)}
                    </div>
                )}

                {status === 'success' && (
                    <div className="gaming-grid">
                        {videos.map((v, i) => <GamingCard key={v.id} video={v} index={i} />)}
                    </div>
                )}

                {status === 'failure' && (
                    <div className="empty-state">
                        <img src={failureImg} alt="failure" />
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We are having some trouble. Please try again.</p>
                        <button className="retry-btn" onClick={this.loadGaming}>Retry</button>
                    </div>
                )}
            </div>
        );
    }
}

export default withNxtStream(Gaming);
