import { createStore, applyMiddleware, Store, Dispatch } from 'redux';
import thunk, { ThunkMiddleware } from 'redux-thunk'; // Import ThunkMiddleware from 'redux-thunk'
import rootReducer, { RootState } from '../reducers'; // Import your root reducer
import { Actions } from '../types';

const middleware = applyMiddleware(thunk as ThunkMiddleware<RootState, Actions>);

const store: Store<RootState, Actions> = createStore(rootReducer, {}, middleware);

export default store;