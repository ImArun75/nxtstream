import { Component } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { withNxtStream } from '../../context/NxtStreamContext';
import { withRouter } from '../../utils/withRouter';
import { registerUser } from '../../services/api';
import './Auth.css';

class Register extends Component {
    state = {
        username: '',
        email: '',
        password: '',
        showPass: false,
        error: '',
        loading: false,
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        const { username, email, password } = this.state;
        const { nxtStream, router } = this.props;

        this.setState({ error: '', loading: true });
        try {
            const data = await registerUser(username, email, password);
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
        const { username, email, password, showPass, error, loading } = this.state;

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
                        <h1>Create Account</h1>
                        <p>Join NxtStream and start watching</p>
                    </div>

                    <form className="auth-form" onSubmit={this.handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="reg-username">Username</label>
                            <input
                                id="reg-username"
                                type="text"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => this.setState({ username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reg-email">Email</label>
                            <input
                                id="reg-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => this.setState({ email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reg-password">Password</label>
                            <input
                                id="reg-password"
                                type={showPass ? 'text' : 'password'}
                                placeholder="Create a password (min 6 chars)"
                                value={password}
                                onChange={(e) => this.setState({ password: e.target.value })}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="show-pass">
                            <input
                                type="checkbox"
                                id="show-reg-password"
                                checked={showPass}
                                onChange={() => this.setState({ showPass: !showPass })}
                            />
                            <label htmlFor="show-reg-password">Show Password</label>
                        </div>

                        {error && <p className="auth-error">*{error}</p>}

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>

                        <p className="auth-switch">
                            Already have an account? <Link to="/login">Sign In</Link>
                        </p>
                    </form>
                </motion.div>
            </div>
        );
    }
}

export default withRouter(withNxtStream(Register));
