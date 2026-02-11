import { Component } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { withNxtStream } from '../../context/NxtStreamContext';
import { withRouter } from '../../utils/withRouter';
import { loginUser } from '../../services/api';
import './Auth.css';

class Login extends Component {
    state = {
        username: '',
        password: '',
        showPass: false,
        error: '',
        loading: false,
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        const { username, password } = this.state;
        const { nxtStream, router } = this.props;

        this.setState({ error: '', loading: true });
        try {
            const data = await loginUser(username, password);
            nxtStream.dispatch({
                type: 'SET_USER',
                payload: { user: data.user, token: data.token }
            });
            router.navigate('/');
        } catch (err) {
            this.setState({ error: err.message });
        } finally {
            this.setState({ loading: false });
        }
    };

    render() {
        const { nxtStream } = this.props;
        const { username, password, showPass, error, loading } = this.state;

        if (nxtStream.state.token) return <Navigate to="/" replace />;

        return (
            <div className="auth-page">
                <motion.div
                    className="auth-card"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="auth-logo">
                        <div className="logo-icon">N</div>
                        <h1>Welcome Back</h1>
                        <p>Sign in to continue to NxtStream</p>
                    </div>

                    <form className="auth-form" onSubmit={this.handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => this.setState({ username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type={showPass ? 'text' : 'password'}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => this.setState({ password: e.target.value })}
                                required
                            />
                        </div>

                        <div className="show-pass">
                            <input
                                type="checkbox"
                                id="show-password"
                                checked={showPass}
                                onChange={() => this.setState({ showPass: !showPass })}
                            />
                            <label htmlFor="show-password">Show Password</label>
                        </div>

                        {error && <p className="auth-error">*{error}</p>}

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>

                        <p className="auth-switch">
                            Don't have an account? <Link to="/register">Sign Up</Link>
                        </p>
                    </form>
                </motion.div>
            </div>
        );
    }
}

export default withRouter(withNxtStream(Login));
