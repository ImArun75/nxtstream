import { createContext, useContext, useReducer, useEffect } from 'react';
import Cookies from 'js-cookie';

const NxtStreamContext = createContext();

const initialState = {
    theme: 'dark', // Default, will be updated from DB on login/load
    user: null,
    token: Cookies.get('nxtstream_token') || null,
    savedVideoIds: new Set(),
    reactions: {}, // { videoId: 'LIKE' | 'DISLIKE' }
    activeCategory: 'Home',
    onlineCount: 0,
};

function reducer(state, action) {
    switch (action.type) {
        case 'TOGGLE_THEME': {
            const newTheme = state.theme === 'dark' ? 'light' : 'dark';
            return { ...state, theme: newTheme };
        }
        case 'SET_USER':
            Cookies.set('nxtstream_token', action.payload.token, { expires: 30 });
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                theme: action.payload.user.theme || state.theme
            };
        case 'SET_USER_DATA':
            return {
                ...state,
                user: action.payload,
                theme: action.payload.theme || state.theme
            };
        case 'LOGOUT':
            Cookies.remove('nxtstream_token');
            return { ...initialState, token: null };
        case 'SET_CATEGORY':
            return { ...state, activeCategory: action.payload };
        case 'TOGGLE_SAVED': {
            const newSet = new Set(state.savedVideoIds);
            if (newSet.has(action.payload)) {
                newSet.delete(action.payload);
            } else {
                newSet.add(action.payload);
            }
            return { ...state, savedVideoIds: newSet };
        }
        case 'SET_SAVED_IDS':
            return { ...state, savedVideoIds: new Set(action.payload) };
        case 'SET_ONLINE_COUNT':
            return { ...state, onlineCount: action.payload };
        case 'SET_REACTIONS':
            return { ...state, reactions: action.payload };
        case 'UPDATE_REACTION': {
            const { videoId, type } = action.payload;
            const newReactions = { ...state.reactions };
            if (type === null) {
                delete newReactions[videoId];
            } else {
                newReactions[videoId] = type;
            }
            return { ...state, reactions: newReactions };
        }
        default:
            return state;
    }
}

export function NxtStreamProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', state.theme);
    }, [state.theme]);

    return (
        <NxtStreamContext.Provider value={{ state, dispatch }}>
            {children}
        </NxtStreamContext.Provider>
    );
}

export function useNxtStream() {
    const context = useContext(NxtStreamContext);
    if (!context) {
        throw new Error('useNxtStream must be used within NxtStreamProvider');
    }
    return context;
}

// Higher-Order Component for Class Components
export function withNxtStream(Component) {
    return function WrappedComponent(props) {
        const { state, dispatch } = useNxtStream();
        return <Component {...props} nxtStream={{ state, dispatch }} />;
    };
}

export default NxtStreamContext;
