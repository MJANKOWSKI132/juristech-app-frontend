import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  TextField,
  Typography,
  makeStyles,
} from '@material-ui/core';
import { useAuth } from '../AuthProvider';
import { Link, useHistory } from 'react-router-dom';
import CustomDialog from './CustomDialog';
import { addDoc, collection } from 'firebase/firestore';
import { firestore } from '../firebase';

const useStyles = makeStyles((theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh'
  },
  title: {
    marginBottom: theme.spacing(4),
  },
  textField: {
    marginBottom: theme.spacing(2),
  },
  button: {
    marginTop: theme.spacing(2),
  },
  link: {
    textDecoration: 'none',
    color: theme.palette.primary.main,
  }
}));

const RegisterScreen: React.FC = () => {
  const classes = useStyles();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { signUp } = useAuth();
  const history = useHistory();
  const [error, setError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(false);
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(false);
    setPassword(event.target.value);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (username.trim() === '') {
        setModalOpen(true);
        setModalTitle('Error');
        setModalContent("Error, username must not be empty!");
        setError(true);
        return;
    }
    if (password.trim() === '') {
        setModalOpen(true);
        setModalTitle('Error');
        setModalContent("Error, password must not be empty!");
        setError(true);
        return;
    }
    setLoading(true);
    try {
        const userCredentials = await signUp(username, password);
        const newUser = {
          userId: userCredentials.user.uid,
          deviceFcmToken: ''
        }
        const docRef = await addDoc(collection(firestore, 'USERS'), newUser);
        history.push("/login");
    } catch (error: any) {
        let errorStr = "Failed to register";
        // if ('code' in error) {
        //   const errorCode = error.code;
        //   if (errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password') {
        //     errorStr = "Invalid credentials provided";
        //   } 
        // }
        setModalOpen(true);
        setModalContent(errorStr);
        setModalTitle('Error');
        setError(true);
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="xs">
      <Box className={classes.container}>
        <Typography variant="h4" className={classes.title}>
          Register
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Username"
            variant="outlined"
            className={classes.textField}
            value={username}
            onChange={handleUsernameChange}
            fullWidth
            error={!!error}
          />
          <TextField
            label="Password"
            variant="outlined"
            type="password"
            className={classes.textField}
            value={password}
            onChange={handlePasswordChange}
            fullWidth
            error={!!error}
          />
          {loading && <LinearProgress style={{width: '100%'}} />}
          <Button
            type="submit"
            variant="contained"
            className={classes.button}
            fullWidth
          >
            Register
          </Button>
          <Typography variant="body2" align="center" style={{marginTop: '5px'}}>
            Already registered?{' '}
            <Link to="/login" className={classes.link}>
              Login here
            </Link>
          </Typography>
        </form>
        <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />
      </Box>
    </Container>
  );
};

export default RegisterScreen;
