import { createStore, applyMiddleware, Store } from 'redux';
import thunk, { ThunkMiddleware } from 'redux-thunk'; // Import ThunkMiddleware from 'redux-thunk'
import rootReducer, { RootState } from '../reducers'; // Import your root reducer
import { Actions } from '../types';

// Apply any middleware, including thunk
const middleware = applyMiddleware(thunk as ThunkMiddleware<RootState, Actions>);

// Create the Redux store
const store: Store<RootState, Actions> = createStore(rootReducer, {}, middleware);

export default store;