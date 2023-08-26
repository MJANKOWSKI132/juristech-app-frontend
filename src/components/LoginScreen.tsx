import React, { useEffect, useState } from 'react';
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  TextField,
  Typography,
  makeStyles,
} from '@material-ui/core';
import { useAuth } from '../AuthProvider';
import { Link, useHistory, useLocation } from 'react-router-dom';
import CustomDialog from './CustomDialog';
import GoogleIcon from '../icons/GoogleIcon';
import { EmailOutlined, Visibility, VisibilityOff, VisibilityOffOutlined, VisibilityOutlined } from '@material-ui/icons';
import { applyActionCode, signInAnonymously } from 'firebase/auth';
import showSnackbar from '../utils/show-snackbar';
import DeviceUnknownOutlinedIcon from '@material-ui/icons/DeviceUnknownOutlined';
import * as FingerprintJS from '@fingerprintjs/fingerprintjs'; 
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore, functions } from '../firebase';
import { httpsCallable } from 'firebase/functions';

const useStyles = makeStyles((theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginBottom: theme.spacing(4),
  },
  textField: {
    marginBottom: theme.spacing(2),
  },
  link: {
    textDecoration: 'none',
    color: theme.palette.primary.main,
    marginTop: '10px'
  },
  backdrop: {
    zIndex: theme.zIndex.drawer + 1,
    color: '#fff',
  }
}));

interface LoginScreenProps {
  visible: boolean;
}
const LoginScreen: React.FC<LoginScreenProps> = ({ visible }) => {
  const classes = useStyles();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, signInWithGoogle } = useAuth();
  const history = useHistory();
  const [error, setError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowpassword] = useState(false);
  const { user, signOutUser, auth, setUser, setInitialising } = useAuth();
  const [backdropOpen, setBackdropOpen] = useState(false);
  const location = useLocation();
  
  const handleClickShowPassword = () => setShowpassword(prev => !prev);

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(false);
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(false);
    setPassword(event.target.value);
  };

  useEffect(() => {
    if (user && user.emailVerified)
      history.push('/app/upload')
  }, [user]);

  const verifyEmail = async (oobCode: string) => {
    setBackdropOpen(true);
    try {
      await applyActionCode(auth, oobCode);
      showSnackbar('Successfully verified email', 'success', false, 5000);
      if (user)
        await signOutUser();
    } catch (error) {
      console.error(error);
      showSnackbar('Unable to verify email', 'error', false, 5000);
    } finally {
      setBackdropOpen(false);
    }
  }

  useEffect(() => {
    const queryString = window.location.search;
    const params = new URLSearchParams(queryString);
    if (!params.has('oobCode') || !params.has('mode'))
        return;
    const oobCode = params.get('oobCode')!;
    const mode = params.get('mode')!;
    if (mode === 'verifyEmail') {
      verifyEmail(oobCode);
    } else if (mode === 'resetPassword') {
      history.push({
        pathname: '/reset-password',
        search: location.search
      })
    }
  }, [location])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (username.trim() === '') {
        setModalTitle('Error');
        setModalContent("Error, username must not be empty!");
        setError(true);
        setModalOpen(true);
        return;
    }
    if (password.trim() === '') {
        setModalTitle('Error');
        setModalContent("Error, password must not be empty!");
        setError(true);
        setModalOpen(true);
        return;
    }
    setLoading(true);
    try {
        await signIn(username, password);
        history.push("/app/upload");
    } catch (error: any) {
        console.error(error);
        let errorStr = "Failed to login given the credentials provided";
        if ('code' in error) {
          const errorCode = error.code;
          if (errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password') {
            errorStr = "Invalid credentials provided";
          } 
        } else if ('message' in error) {
          errorStr = error.message;
        }
        setModalOpen(true);
        setModalContent(errorStr);
        setModalTitle('Error');
        setError(true);
    }
    setLoading(false);
  };

  const handleLoginWithGoogle = async (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    event.stopPropagation();
    setLoading(true);
    try {
      const isAnonymousUserCurrentlyLoggedIn = user && user.isAnonymous;
      let anonymousUserId = '';
      let anonymousUserAppId = '';
      if (isAnonymousUserCurrentlyLoggedIn) {
        const newUserDocRef = doc(firestore, 'USERS', user.uid);
        try {
          const matchingNewUserDoc = await getDoc(newUserDocRef);
          if (!matchingNewUserDoc.exists())
            throw new Error( `No such user document exists with ID: ${user.uid}`);
          anonymousUserId = user.uid;
          anonymousUserAppId = matchingNewUserDoc.data()!.appId;
        } catch (retrieveAnonymousUserDocError: any) {
          console.error('Error whilst retrieving anonymous user doc: ', retrieveAnonymousUserDocError);
        }
      }
      const userCredential = await signInWithGoogle();

      const newUserDocRef = doc(firestore, 'USERS', userCredential.user.uid);
      try {
        const matchingNewUserDoc = await getDoc(newUserDocRef);
        if (matchingNewUserDoc.exists()) {
          history.push('/app/upload');
          return;
        }
      } catch (retrieveUserDocError: any) {

      }

      setInitialising(true);
      if (isAnonymousUserCurrentlyLoggedIn) {
        try {
          const mergeAnonymousUserResponse = await httpsCallable(functions, 'mergeAnonymousAccountWithNewlyRegisteredUser')({
            anonymousUserId, 
            appId: anonymousUserAppId
          })
          console.log(mergeAnonymousUserResponse);
        } catch (mergeAnonymousUserError: any) {
          console.error(mergeAnonymousUserError);
        }
      }
      
      const now = new Date();
      const newUser = {
        appId: userCredential.user.uid,
        timeCreated: now,
        timeLastModified: now,
        email: userCredential.user.email,
        isAnonymous: false
      }
      await setDoc(newUserDocRef, newUser);
      setUser(userCredential.user);
      setInitialising(false);
      history.push("/app/upload");

    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleLoginAnonymously = async (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    event.stopPropagation();
    if (user) {
      if (user.isAnonymous)
        history.push('/app/upload');
      return;
    }
    setInitialising(true);
    let deviceFingerprintId = localStorage.getItem('id');
    if (!deviceFingerprintId) {
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      deviceFingerprintId = result.visitorId;
      localStorage.setItem('id', deviceFingerprintId);
    } else {
      localStorage.setItem('id', deviceFingerprintId);
    }

    const anonymousUserCredential = await signInAnonymously(auth);
    const newUserDocRef = doc(firestore, 'USERS', anonymousUserCredential.user.uid);
    const now = new Date();
    await setDoc(newUserDocRef, {
      appId: deviceFingerprintId,
      timeCreated: now,
      timeLastModified: now,
      isAnonymous: true
    })
    setUser(anonymousUserCredential.user)
    history.push('/app/upload')
    setInitialising(false);
  }

  return (
    <Container maxWidth="xs" style={{ display: visible ? 'block' : 'none' }}>
      <Box className={classes.container}>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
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
            type={showPassword ? 'text' : 'password'}
            className={classes.textField}
            value={password}
            onChange={handlePasswordChange}
            fullWidth
            error={!!error}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword}>
                    {showPassword ? <VisibilityOutlined /> : <VisibilityOffOutlined />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {loading && <LinearProgress style={{width: '100%', marginBottom: '16px'}} />}
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            startIcon={<EmailOutlined />}
          >
            Login
          </Button>
        </form>
        <Grid container alignItems="center" spacing={3} style={{marginTop: '5px'}}>
          <Grid item xs>
            <Divider />
          </Grid>
          <Grid item>OR</Grid>
          <Grid item xs>
            <Divider />
          </Grid>
        </Grid>
        <Button
            type="submit"
            variant="outlined"
            color="default"
            fullWidth
            style={{
              marginTop: '15px'
            }}
            startIcon={<GoogleIcon />}
            onClick={e => handleLoginWithGoogle(e)}
        >
          Log in with Google
        </Button>
        <Button
            variant="outlined"
            color="default"
            fullWidth
            style={{
              marginTop: '15px'
            }}
            startIcon={<DeviceUnknownOutlinedIcon />}
            onClick={e => handleLoginAnonymously(e)}
        >
          Proceed as anonymous user
        </Button>
        <Link to="/forgot-password" className={classes.link}>
          Forgot password?
        </Link>
        <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />
        <Backdrop className={classes.backdrop} open={backdropOpen}>
          <CircularProgress color="inherit" />
        </Backdrop>
      </Box>
    </Container>
  );
};

export default LoginScreen;
