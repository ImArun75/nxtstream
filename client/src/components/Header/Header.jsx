import { Component } from 'react';
import { Link } from 'react-router-dom';
import { FaMoon, FaBars } from 'react-icons/fa';
import { FiSun } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { withNxtStream } from '../../context/NxtStreamContext';
import { withRouter } from '../../utils/withRouter';
import { updateUserTheme } from '../../services/api';
import './Header.css';

class Header extends Component {
    state = {
        showLogout: false,
    };

    handleToggleTheme = async () => {
        const { nxtStream } = this.props;
        const { state, dispatch } = nxtStream;
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';

        // Optimistic update in context
        dispatch({ type: 'TOGGLE_THEME' });

        // Persist to DB if logged in
        if (state.token) {
            try {
                await updateUserTheme(state.token, newTheme);
            } catch (err) {
                console.error('Failed to sync theme to DB', err);
            }
        }
    };

    handleLogout = () => {
        const { nxtStream, router } = this.props;
        nxtStream.dispatch({ type: 'LOGOUT' });
        router.navigate('/login');
    };

    render() {
        const { onToggleSidebar, nxtStream } = this.props;
        const { state } = nxtStream;
        const { showLogout } = this.state;

        return (
            <>
                <header className="header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button className="hamburger" onClick={onToggleSidebar}>
                            <FaBars />
                        </button>
                        <Link to="/" className="header-logo">
                            <div style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontWeight: 800, fontSize: '0.9rem'
                            }}>
                                N
                            </div>
                            NxtStream
                        </Link>
                    </div>

                    <div className="header-right">
                        <div className="online-badge">
                            <span className="live-dot" />
                            {state.onlineCount} online
                        </div>

                        <button
                            className="theme-toggle"
                            onClick={this.handleToggleTheme}
                            aria-label="Toggle theme"
                        >
                            {state.theme === 'dark' ? <FiSun /> : <FaMoon />}
                        </button>

                        <Link to="/profile" className="profile-btn">
                            <img
                                src={`https://ui-avatars.com/api/?name=${state.user?.username || 'U'}&background=6366f1&color=fff&bold=true`}
                                alt="profile"
                            />
                        </Link>

                        <button className="logout-btn" onClick={() => this.setState({ showLogout: true })}>
                            Logout
                        </button>
                    </div>
                </header>

                <AnimatePresence>
                    {showLogout && (
                        <motion.div
                            className="modal-overlay"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => this.setState({ showLogout: false })}
                        >
                            <motion.div
                                className="modal-card"
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <p>Are you sure you want to logout?</p>
                                <div className="modal-actions">
                                    <button className="modal-cancel" onClick={() => this.setState({ showLogout: false })}>
                                        Cancel
                                    </button>
                                    <button className="modal-confirm" onClick={this.handleLogout}>
                                        Confirm
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </>
        );
    }
}

export default withRouter(withNxtStream(Header));
