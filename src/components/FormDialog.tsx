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
    contentPlaceholder: string;
}

const FormDialog: React.FC<FormDialogProps> = ({ 
    open, 
    setOpen, 
    title, 
    content, 
    handleProceed, 
    handleCancel, 
    proceedText, 
    cancelText,
    contentPlaceholder
}) => {
  const [value, setValue] = useState('');

  const proceed = () => {
    handleProceed(value);
    setValue('');
  }

  return (
      <Dialog open={open} onClose={handleCancel} aria-labelledby="form-dialog-title">
        <DialogTitle id="form-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {content}
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="name"
            label={contentPlaceholder}
            type="text"
            fullWidth
            value={value}
            onChange={e => setValue(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={proceed} color="primary">
            {proceedText}
          </Button>
          <Button onClick={handleCancel} color="primary">
            {cancelText}
          </Button>
        </DialogActions>
      </Dialog>
  );
}

export default FormDialog;
