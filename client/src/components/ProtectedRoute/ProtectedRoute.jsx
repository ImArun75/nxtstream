import { Component } from 'react';
import { Navigate } from 'react-router-dom';
import { withNxtStream } from '../../context/NxtStreamContext';

class ProtectedRoute extends Component {
    render() {
        const { children, nxtStream } = this.props;
        if (!nxtStream.state.token) {
            return <Navigate to="/login" replace />;
        }
        return children;
    }
}

export default withNxtStream(ProtectedRoute);
