import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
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
import { addDoc, collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, firestore, functions } from '../firebase';
import { updateProfile } from 'firebase/auth';
import { EmailOutlined, Visibility, VisibilityOff, VisibilityOffOutlined, VisibilityOutlined } from '@material-ui/icons';
import GoogleIcon from '../icons/GoogleIcon';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import InfoText from './InfoText';
import showSnackbar from '../utils/show-snackbar';
import authorisedRequest from '../utils/authorisedRequest';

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
  button: {
    marginTop: theme.spacing(2),
  },
  link: {
    textDecoration: 'none',
    color: theme.palette.primary.main,
  }
}));

interface RegisterScreenProps {
  onSubmit: () => void;
  visible: boolean;
  referrer: string | null;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onSubmit, visible, referrer }) => {
  const classes = useStyles();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { signUp, signInWithGoogle, setInitialising, setUser } = useAuth();
  const history = useHistory();
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleClickShowPassword = () => setShowPassword(prev => !prev);
  const handleClickShowConfirmPassword = () => setShowConfirmPassword(prev => !prev);
  
  const [mergeAnonymousAccountChecked, setMergeAnonymousAccountChecked] = useState(true);

  const handleMergeAnonymousAccountCheckedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMergeAnonymousAccountChecked(event.target.checked);
  };

  const { user } = useAuth();

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);
    setPassword(event.target.value);
  };

  const handleConfirmPasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);
    setConfirmPassword(event.target.value)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (username.trim() === '') {
        setModalTitle('Error');
        setModalContent("Error, username must not be empty!");
        setUsernameError(true);
        setModalOpen(true);
        return;
    }
    if (password.trim() === '') {
        setModalTitle('Error');
        setModalContent("Error, password must not be empty!");
        setPasswordError(true);
        setModalOpen(true);
        return;
    }
    if (confirmPassword.trim() === '') {
      setModalTitle('Error');
      setModalContent("Error, please confirm your password");
      setConfirmPasswordError(true);
      setModalOpen(true);
      return;
    }
    if (confirmPassword !== password) {
      setModalTitle('Error');
      setModalContent("Error, passwords do not match");
      setConfirmPasswordError(true);
      setPasswordError(true);
      setModalOpen(true);
      return;
    }
    setLoading(true);
    try {
        const isAnonymousUserCurrentlyLoggedIn = user && user.isAnonymous && mergeAnonymousAccountChecked;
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

        const userCredentials = await signUp(username, password);

        if (isAnonymousUserCurrentlyLoggedIn) {
          try {
            const { data } = await authorisedRequest({
              method: 'POST',
              url: 'https://case-study-app-7dbed.ts.r.appspot.com/mergeAnonymousAccountWithNewlyRegisteredUser',
              data: {
                anonymousUserId, 
                appId: anonymousUserAppId
              }
            });
          } catch (mergeAnonymousUserError: any) {
            console.error(mergeAnonymousUserError);
          }
        }

        const now = new Date();
        const newUser = {
          timeCreated: now,
          timeLastModified: now,
          email: userCredentials.user.email,
          isAnonymous: false
        }
        const newUserDocRef = doc(firestore, 'USERS', userCredentials.user.uid);
        await setDoc(newUserDocRef, newUser);
        if (!!referrer) {
          try {
            const { data } = await authorisedRequest({
              method: 'POST',
              url: 'https://case-study-app-7dbed.ts.r.appspot.com/completeReferral',
              data: {
                referrerEmail: referrer
              }
            });
          } catch (e: any) {
            console.error(e);
            showSnackbar('An error occurred whilst completing the referral', 'error', false, 3000);
          }
        }
        onSubmit();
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
        setUsernameError(true);
        setPasswordError(true);
        setConfirmPasswordError(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupWithGoogle = async (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const isAnonymousUserCurrentlyLoggedIn = user && user.isAnonymous && mergeAnonymousAccountChecked;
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
          const { data } = await authorisedRequest({
            method: 'POST',
            url: 'https://case-study-app-7dbed.ts.r.appspot.com/mergeAnonymousAccountWithNewlyRegisteredUser',
            data: {
              anonymousUserId, 
              appId: anonymousUserAppId
            }
          });
        } catch (mergeAnonymousUserError: any) {
          console.error(mergeAnonymousUserError);
        }
      }
      

      const now = new Date();
      const newUser = {
        timeCreated: now,
        timeLastModified: now,
        email: userCredential.user.email,
        isAnonymous: false
      }
      await setDoc(newUserDocRef, newUser);
      if (!!referrer) {
        try {
          const { data } = await authorisedRequest({
            method: 'POST',
            url: 'https://case-study-app-7dbed.ts.r.appspot.com/completeReferral',
            data: {
              referrerEmail: referrer
            }
          });
        } catch (e: any) {
          console.error(e);
          showSnackbar('An error occurred whilst completing the referral', 'error', false, 3000);
        }
      }
      setUser(userCredential.user);
      setInitialising(false);
      history.push("/app/upload");

    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && user.emailVerified)
      history.push('/app/upload')
  }, [user]);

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
            error={!!usernameError}
          />
          <TextField
            label="Password"
            variant="outlined"
            type={showPassword ? 'text' : 'password'}
            className={classes.textField}
            value={password}
            onChange={handlePasswordChange}
            fullWidth
            error={!!passwordError}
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
          <TextField
            label="Confirm Password"
            variant="outlined"
            type={showConfirmPassword ? 'text' : 'password'}
            className={classes.textField}
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
            fullWidth
            error={!!confirmPasswordError}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowConfirmPassword}>
                    {showConfirmPassword ? <VisibilityOutlined /> : <VisibilityOffOutlined />}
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
            Continue with email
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
            onClick={e => handleSignupWithGoogle(e)}
        >
          Signup with google
        </Button>
        {modalOpen && <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />}
      </Box>
      {
        !!referrer &&
        <Box marginTop='20px'>
          <InfoText isError={false} message={`Referred by: ${referrer}`} />
        </Box>
      }
      {
        user && user.isAnonymous &&
        <Box display='flex' justifyContent='center' alignItems='center'>
          <FormControlLabel
            style={{ marginRight: '0px', marginTop: '20px' }}
            control={
              <Checkbox
                checked={mergeAnonymousAccountChecked}
                onChange={handleMergeAnonymousAccountCheckedChange}
                name="mergeAnonymousChecked"
                color="primary"
              />
            }
            label="Merge anonymous account?"
          />
        </Box>
    }
    </Container>
  );
};

export default RegisterScreen;
