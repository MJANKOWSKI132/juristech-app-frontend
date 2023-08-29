import React from 'react';
import '../index.css';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';

const ThreeDots: React.FC = () => {
    const { darkMode } = useSelector((root: RootState) => root.theme);

    return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="dot" style={{ backgroundColor: darkMode ? 'white' : 'black' }}></div>
            <div className="dot" style={{ backgroundColor: darkMode ? 'white' : 'black' }}></div>
            <div className="dot" style={{ backgroundColor: darkMode ? 'white' : 'black' }}></div>
        </div>
    );
}

export default ThreeDots;