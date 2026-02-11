import { Component } from 'react';
import { Link } from 'react-router-dom';
import { FaPlay } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { AiFillLike, AiFillDislike } from 'react-icons/ai';
import { withNxtStream } from '../../context/NxtStreamContext';
import './VideoCard.css';

function formatTime(dateStr) {
    try {
        const d = new Date(dateStr);
        let dist = formatDistanceToNow(d, { includeSeconds: true });
        dist = dist.replace(/(over|almost|about|less than|more than)/gi, '').trim();
        return `${dist} ago`;
    } catch {
        return '';
    }
}

export class VideoCard extends Component {
    render() {
        const { video, index = 0 } = this.props;
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
            >
                <Link to={`/videos/${video.id}`} style={{ textDecoration: 'none' }}>
                    <div className="video-card">
                        <div className="thumb-wrapper">
                            <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
                            <div className="thumb-overlay">
                                <div className="play-icon"><FaPlay /></div>
                            </div>
                        </div>
                        <div className="card-info">
                            {video.channel?.profileImageUrl && (
                                <img
                                    className="channel-avatar"
                                    src={video.channel.profileImageUrl}
                                    alt={video.channel.name}
                                />
                            )}
                            <div className="card-meta">
                                <h3 className="card-title">{video.title}</h3>
                                {video.channel?.name && (
                                    <p className="card-channel">{video.channel.name}</p>
                                )}
                                <div className="card-stats">
                                    <span>{video.viewCount} views</span>
                                    {video.publishedAt && (
                                        <>
                                            <span className="dot" />
                                            <span>{formatTime(video.publishedAt)}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </Link>
            </motion.div>
        );
    }
}

export class TrendingCard extends Component {
    render() {
        const { video, index = 0 } = this.props;
        return (
            <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
            >
                <Link to={`/videos/${video.id}`} style={{ textDecoration: 'none' }}>
                    <div className="trending-card">
                        <div className="thumb-wrapper">
                            <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
                        </div>
                        <div className="card-meta">
                            <h3 className="card-title">{video.title}</h3>
                            {video.channel?.name && (
                                <p className="card-channel">{video.channel.name}</p>
                            )}
                            <div className="card-stats">
                                <span>{video.viewCount} views</span>
                                {video.publishedAt && (
                                    <>
                                        <span className="dot" />
                                        <span>{formatTime(video.publishedAt)}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </Link>
            </motion.div>
        );
    }
}

export class GamingCard extends Component {
    render() {
        const { video, index = 0 } = this.props;
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
            >
                <Link to={`/videos/${video.id}`} style={{ textDecoration: 'none' }}>
                    <div className="gaming-card">
                        <div className="thumb-wrapper">
                            <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
                        </div>
                        <div className="card-info">
                            <div className="card-meta">
                                <h3 className="card-title">{video.title}</h3>
                                <div className="card-stats">
                                    <span>{video.viewCount} Watching Worldwide</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Link>
            </motion.div>
        );
    }
}

class HistoryCardBase extends Component {
    render() {
        const { video, index = 0, nxtStream } = this.props;
        const reaction = nxtStream.state.reactions[video.id];

        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
            >
                <Link to={`/videos/${video.id}`} style={{ textDecoration: 'none' }}>
                    <div className="history-card">
                        <div className="thumb-wrapper">
                            <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
                            {reaction && (
                                <div className={`reaction-badge ${reaction.toLowerCase()}`}>
                                    {reaction === 'LIKE' ? <AiFillLike /> : <AiFillDislike />}
                                </div>
                            )}
                        </div>
                        <div className="card-meta">
                            <h3 className="card-title">{video.title}</h3>
                            {video.channel?.name && <p className="card-channel">{video.channel.name}</p>}
                            <div className="card-stats">
                                <span>{video.viewCount} views</span>
                                {video.watchedAt && (
                                    <>
                                        <span className="dot" />
                                        <span>Watched {formatTime(video.watchedAt)}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </Link>
            </motion.div>
        );
    }
}

export const HistoryCard = withNxtStream(HistoryCardBase);

export class SkeletonCard extends Component {
    render() {
        const { type = 'video' } = this.props;
        if (type === 'history') {
            return (
                <div className="skeleton-card" style={{ display: 'flex', gap: 12, padding: 8 }}>
                    <div className="skeleton skeleton-thumb" style={{ width: 180, minWidth: 180, height: 100 }} />
                    <div style={{ flex: 1, paddingTop: 4 }}>
                        <div className="skeleton skeleton-line" style={{ marginBottom: 8 }} />
                        <div className="skeleton skeleton-line short" />
                    </div>
                </div>
            );
        }
        if (type === 'gaming') {
            return (
                <div className="skeleton-card">
                    <div className="skeleton-thumb skeleton" style={{ aspectRatio: '3/4' }} />
                    <div style={{ padding: 12 }}>
                        <div className="skeleton skeleton-line" style={{ width: '80%', marginBottom: 6 }} />
                        <div className="skeleton skeleton-line short" />
                    </div>
                </div>
            );
        }
        return (
            <div className="skeleton-card">
                <div className="skeleton-thumb skeleton" />
                <div className="skeleton-info">
                    <div className="skeleton-avatar skeleton" />
                    <div className="skeleton-lines">
                        <div className="skeleton skeleton-line" />
                        <div className="skeleton skeleton-line short" />
                    </div>
                </div>
            </div>
        );
    }
}
