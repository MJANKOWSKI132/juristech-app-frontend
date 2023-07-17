import React, { useState } from 'react';
import { Modal, Button } from '@material-ui/core';

interface CustomModalProps{
    open: boolean;
    onClose: () => void;
    modalContent: string;
    modalTitle: string;
}

const CustomModal: React.FC<CustomModalProps> = ({ open, onClose, modalContent, modalTitle }) => {
    return (
        <Modal open={open} onClose={onClose}>
            <div>
                <h2>{modalTitle}</h2>
                <p>{modalContent}</p>
                <Button onClick={onClose}>Close</Button>
            </div>
        </Modal>
    )
}

export default CustomModal;