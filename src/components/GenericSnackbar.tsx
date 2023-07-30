import React, { useState } from 'react';
import Button from '@material-ui/core/Button';
import Snackbar from '@material-ui/core/Snackbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiAlert, { AlertProps, Color } from '@material-ui/lab/Alert';
import { Theme, makeStyles } from '@material-ui/core';

interface GenericSnackbarProps {
    open: boolean;
    setOpen: (arg: boolean) => void;
    showUndo: boolean;
    autoHideDuration?: number;
    undo: (() => Promise<void>) | null;
    message: string;
    severity: Color;
}


function Alert(props: AlertProps) {
    return <MuiAlert elevation={6} variant="filled" {...props} />;
}

const GenericSnackbar: React.FC<GenericSnackbarProps> = ({
    open,
    setOpen,
    showUndo,
    undo,
    message,
    severity,
    autoHideDuration
}) => {

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = (event: React.SyntheticEvent | React.MouseEvent, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpen(false);
  };

  return (
      <Snackbar
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        open={open}
        autoHideDuration={autoHideDuration || 4000}
        onClose={handleClose}
      >
        <Alert severity={severity}>
            <>
                {message}
                {
                    showUndo &&
                    <Button color="secondary" size="small" onClick={async e => {
                        if (undo) {
                            await undo();
                        }
                        handleClose(e);
                    }}>
                        UNDO
                    </Button>
                }
                <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
                <CloseIcon fontSize="small" />
                </IconButton>
            </>
          </Alert>
      </Snackbar>
  );
}

export default GenericSnackbar;
