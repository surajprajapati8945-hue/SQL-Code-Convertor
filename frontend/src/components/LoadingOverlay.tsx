// components/LoadingOverlay.tsx
import React from 'react';
import { RotatingLines } from 'react-loader-spinner';
import styles from '@/styles/LoadingOverlay.module.css'; 

interface LoadingOverlayProps {
    percentage: number;
    message?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ percentage, message }) => {
    return (
        <div className={styles.overlay}>
            <div className={styles.spinnerContainer}>
                <RotatingLines strokeColor="grey" strokeWidth="5" animationDuration="0.75" width="60" visible />
                <div className={styles.percentageText}>{percentage.toFixed(0)}%</div>
                {message && <p className={styles.message}>{message}</p>}
            </div>
        </div>
    );
};

export default LoadingOverlay;