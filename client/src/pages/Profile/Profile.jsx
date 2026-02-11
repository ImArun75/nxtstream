import { Component } from 'react';
import { motion } from 'framer-motion';
import { getProfile } from '../../services/api';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class Profile extends Component {
    state = {
        profile: null,
        status: 'loading',
    };

    componentDidMount() {
        this.loadProfile();
    }

    loadProfile = async () => {
        const { state } = this.props.nxtStream;
        if (!state.token) {
            this.setState({ status: 'failure' });
            return;
        }

        this.setState({ status: 'loading' });
        try {
            const data = await getProfile(state.token);
            this.setState({ profile: data, status: 'success' });
        } catch {
            this.setState({ status: 'failure' });
        }
    };

    render() {
        const { profile, status } = this.state;

        if (status === 'loading') {
            return (
                <div className="page-content">
                    <div className="page-loader"><div className="spinner" /></div>
                </div>
            );
        }

        if (status === 'failure' || !profile) {
            return (
                <div className="page-content">
                    <div className="empty-state">
                        <h2>Could not load profile</h2>
                        <button className="retry-btn" onClick={this.loadProfile}>Retry</button>
                    </div>
                </div>
            );
        }

        return (
            <motion.div
                className="page-content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="profile-page">
                    <div className="profile-card">
                        <img
                            className="profile-avatar"
                            src={`https://ui-avatars.com/api/?name=${profile.username}&background=6366f1&color=fff&bold=true&size=200`}
                            alt={profile.username}
                        />
                        <h2>{profile.username}</h2>
                        <p className="profile-email">{profile.email}</p>

                        <div className="profile-stats">
                            <div className="stat-item">
                                <div className="stat-value">{profile.saved_count}</div>
                                <div className="stat-label">Saved</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{profile.history_count}</div>
                                <div className="stat-label">Watched</div>
                            </div>
                        </div>

                        <p className="profile-joined">
                            Member since {new Date(profile.created_at).toLocaleDateString('en-US', {
                                year: 'numeric', month: 'long', day: 'numeric'
                            })}
                        </p>
                    </div>
                </div>
            </motion.div>
        );
    }
}

export default withNxtStream(Profile);
