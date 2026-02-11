import { Component } from 'react';
import { Link } from 'react-router-dom';
import { AiFillHome } from 'react-icons/ai';
import { FaFire, FaHistory } from 'react-icons/fa';
import { SiYoutubegaming } from 'react-icons/si';
import { RiMenuAddLine } from 'react-icons/ri';
import { FiUser } from 'react-icons/fi';
import { withNxtStream } from '../../context/NxtStreamContext';
import { withRouter } from '../../utils/withRouter';
import './Sidebar.css';

const navItems = [
    { path: '/', label: 'Home', icon: AiFillHome, category: 'Home' },
    { path: '/trending', label: 'Trending', icon: FaFire, category: 'Trending' },
    { path: '/gaming', label: 'Gaming', icon: SiYoutubegaming, category: 'Gaming' },
    { path: '/saved-videos', label: 'Saved Videos', icon: RiMenuAddLine, category: 'SavedVideos' },
    { path: '/history', label: 'History', icon: FaHistory, category: 'History' },
    { path: '/profile', label: 'Profile', icon: FiUser, category: 'Profile' },
];

class Sidebar extends Component {
    isActive = (path) => {
        const { location } = this.props.router;
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    render() {
        const { isOpen, onClose, nxtStream } = this.props;
        const { dispatch } = nxtStream;

        return (
            <>
                {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
                <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`nav-item ${this.isActive(item.path) ? 'active' : ''}`}
                                onClick={() => {
                                    dispatch({ type: 'SET_CATEGORY', payload: item.category });
                                    onClose?.();
                                }}
                            >
                                <span className="nav-icon">
                                    <item.icon />
                                </span>
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="sidebar-footer">
                        <h4>Contact Us</h4>
                        <div className="social-icons">
                            <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-facebook-logo-img.png" alt="facebook" />
                            <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-twitter-logo-img.png" alt="twitter" />
                            <img src="https://assets.ccbp.in/frontend/react-js/nxt-watch-linked-in-logo-img.png" alt="linkedin" />
                        </div>
                        <p>Enjoy! Now to see your channels and recommendations!</p>
                    </div>
                </aside>
            </>
        );
    }
}

export default withRouter(withNxtStream(Sidebar));
