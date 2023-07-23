import React from 'react';
import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import Slide from '@material-ui/core/Slide';
import { TransitionProps } from '@material-ui/core/transitions';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children?: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface CustomDialogProps {
  open: boolean;
  setOpen: (arg: boolean) => void;
  content: string;
  title: string;
  onProceed: () => void;
  proceedText?: string;
  onCancel?:() => void;
  cancelText?: string;
}

const CustomDialog: React.FC<CustomDialogProps> = ({ open, setOpen, content, title, onProceed, onCancel, proceedText, cancelText }) => {
  return (
      <Dialog
        open={open}
        keepMounted
        onClose={() => setOpen(false)}
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
      >
        <DialogTitle id="alert-dialog-slide-title">{title}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-slide-description">
            {content}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={onProceed} color="primary">
            {proceedText || 'OK'}
          </Button>
          {
            onCancel &&
            <Button onClick={onCancel} color="primary">
              {cancelText || 'CANCEL'}
            </Button>
          }
        </DialogActions>
      </Dialog>
  );
}

export default CustomDialog;