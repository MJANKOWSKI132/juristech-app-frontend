import React, { useState } from 'react';
import Button from '@material-ui/core/Button';
import TextField from '@material-ui/core/TextField';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';

interface FormDialogProps {
    open: boolean;
    setOpen: (arg: boolean) => void;
    title: string;
    content: string;
    handleProceed: (val: string) => void;
    handleCancel: () => void;
    proceedText: string;
    cancelText: string;
}

const FormDialog: React.FC<FormDialogProps> = ({ 
    open, 
    setOpen, 
    title, 
    content, 
    handleProceed, 
    handleCancel, 
    proceedText, 
    cancelText 
}) => {
  const [value, setValue] = useState('');

  return (
      <Dialog open={open} onClose={() => handleCancel()} aria-labelledby="form-dialog-title">
        <DialogTitle id="form-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {content}
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="name"
            label="Email Address"
            type="email"
            fullWidth
            value={value}
            onChange={e => setValue(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => handleCancel()} color="primary">
            {cancelText}
          </Button>
          <Button onClick={() => handleProceed(value)} color="primary">
            {proceedText}
          </Button>
        </DialogActions>
      </Dialog>
  );
}

export default FormDialog;
