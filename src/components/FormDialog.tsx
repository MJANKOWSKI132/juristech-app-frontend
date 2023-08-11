import React, { useState, useEffect } from 'react';
import Button from '@material-ui/core/Button';
import TextField from '@material-ui/core/TextField';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import { makeStyles } from '@material-ui/core';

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
    hasError: boolean;
    helperText: string;
    setHasError: (err: boolean) => void;
    setHelperText: (txt: string) => void;
    initialValue: string;
}

const useStyles = makeStyles(() => ({
  paper: { minWidth: "50vw" },
}));

const FormDialog: React.FC<FormDialogProps> = ({ 
    open, 
    setOpen, 
    title, 
    content, 
    handleProceed, 
    handleCancel, 
    proceedText, 
    cancelText,
    contentPlaceholder,
    hasError,
    helperText,
    setHasError,
    setHelperText,
    initialValue
}) => {
  const [value, setValue] = useState('');

  const classes = useStyles();

  const proceed = () => {
    handleProceed(value);
    setOpen(false);
  }

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue])

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setValue(e.target.value)
    setHasError(false);
    setHelperText('')
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      proceed();
    }
  };

  const onCancel = () => {
    handleCancel();
    setOpen(false)
  }

  useEffect(() => {
    if (!open)
      setValue('');
  }, [open])

  return (
      <Dialog onSubmit={e => {
        e.preventDefault();
        proceed();
      }} onKeyUp={e => {
        if (e.keyCode === 13) {
          e.preventDefault();
          proceed();
        }
      }} open={open} onClose={handleCancel} classes={{paper: classes.paper}} aria-labelledby="form-dialog-title">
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
            onChange={onChange}
            error={hasError}
            helperText={helperText}
            onKeyDown={onKeyDown}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={proceed}>
            {proceedText}
          </Button>
          <Button onClick={onCancel}>
            {cancelText}
          </Button>
        </DialogActions>
      </Dialog>
  );
}

export default FormDialog;
