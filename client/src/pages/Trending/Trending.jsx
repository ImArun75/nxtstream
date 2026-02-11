import { Component } from 'react';
import { FaFire } from 'react-icons/fa';
import { fetchTrendingVideos } from '../../services/api';
import { TrendingCard, SkeletonCard } from '../../components/VideoCard/VideoCard';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class Trending extends Component {
    state = {
        videos: [],
        status: 'loading',
    };

    componentDidMount() {
        this.loadTrending();
    }

    loadTrending = async () => {
        this.setState({ status: 'loading' });
        try {
            const data = await fetchTrendingVideos();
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
                    <div className="section-icon"><FaFire /></div>
                    <h1>Trending</h1>
                </div>

                {status === 'loading' && (
                    <div className="trending-list">
                        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {status === 'success' && (
                    <div className="trending-list">
                        {videos.map((v, i) => <TrendingCard key={v.id} video={v} index={i} />)}
                    </div>
                )}

                {status === 'failure' && (
                    <div className="empty-state">
                        <img src={failureImg} alt="failure" />
                        <h2>Oops! Something Went Wrong</h2>
                        <p>We are having some trouble. Please try again.</p>
                        <button className="retry-btn" onClick={this.loadTrending}>Retry</button>
                    </div>
                )}
            </div>
        );
    }
}

export default withNxtStream(Trending);
