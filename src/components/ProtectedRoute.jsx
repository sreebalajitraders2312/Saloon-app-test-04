import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // If user has a role but not the allowed one, redirect to their home or login
        return <Navigate to={user.role === 'admin' ? '/admin' : '/receptionist'} replace />;
    }

    return children;
};
