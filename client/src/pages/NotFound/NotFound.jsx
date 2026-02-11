import { Component } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { withNxtStream } from '../../context/NxtStreamContext';
import '../Pages.css';

class NotFound extends Component {
    render() {
        const { state } = this.props.nxtStream;
        const imgUrl = state.theme === 'dark'
            ? 'https://assets.ccbp.in/frontend/react-js/nxt-watch-not-found-dark-theme-img.png'
            : 'https://assets.ccbp.in/frontend/react-js/nxt-watch-not-found-light-theme-img.png';

        return (
            <motion.div
                className="page-content not-found-page"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
            >
                <img src={imgUrl} alt="page not found" />
                <h1>Page Not Found</h1>
                <p>We are sorry, the page you requested could not be found.</p>
                <Link to="/">
                    <button className="retry-btn">Go Home</button>
                </Link>
            </motion.div>
        );
    }
}

export default withNxtStream(NotFound);
