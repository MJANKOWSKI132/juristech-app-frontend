import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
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
import { addDoc, collection, doc, getDocs, limit, query, updateDoc, where } from 'firebase/firestore';
import { firestore, messaging } from '../firebase';
import { getToken, onMessage } from 'firebase/messaging';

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

const LoginScreen: React.FC = () => {
  const classes = useStyles();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { signIn } = useAuth();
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
        const userCredentials = await signIn(username, password);
        const q = query(
          collection(firestore, 'USERS'),
          where('userId', '==', userCredentials.user.uid),
          limit(1)
        )
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
          const deviceFcmToken = await getToken(messaging, {
            vapidKey: process.env!.REACT_APP_FCM_PUBLIC_KEY
          })
          console.log(deviceFcmToken);
          onMessage(messaging, payload => console.log(payload));
          const newUser = {
            userId: userCredentials.user.uid,
            deviceFcmToken
          };
          await addDoc(collection(firestore, 'USERS'), newUser)
          history.push("/app/upload");
        } else {
          const docId = querySnapshot.docs[0].id;
          const docRef = doc(firestore, 'USERS', docId);
          const deviceFcmToken = await getToken(messaging, {
            vapidKey: process.env!.REACT_APP_FCM_PUBLIC_KEY
          })
          console.log(deviceFcmToken);
          onMessage(messaging, payload => console.log(payload));
          await updateDoc(docRef, {
            deviceFcmToken
          })
          history.push("/app/upload");
        }
    } catch (error: any) {

        let errorStr = "Failed to login given the credentials provided";
        if ('code' in error) {
          const errorCode = error.code;
          if (errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password') {
            errorStr = "Invalid credentials provided";
          } 
        }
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
          Login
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
            Log in
          </Button>
          <Typography variant="body2" align="center" style={{marginTop: '5px'}}>
            Don't have an account?{' '}
            <Link to="/register" className={classes.link}>
              Register here
            </Link>
          </Typography>
        </form>
        <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />
      </Box>
    </Container>
  );
};

export default LoginScreen;
