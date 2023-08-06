import React, { useState } from 'react';
import {
  Box,
  Button,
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
import { Link, useHistory } from 'react-router-dom';
import CustomDialog from './CustomDialog';
import GoogleIcon from '../icons/GoogleIcon';
import { EmailOutlined, Visibility, VisibilityOff, VisibilityOffOutlined, VisibilityOutlined } from '@material-ui/icons';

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
  link: {
    textDecoration: 'none',
    color: theme.palette.primary.main,
  }
}));

const LoginScreen: React.FC = () => {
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

  const handleClickShowPassword = () => setShowpassword(prev => !prev);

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
    setLoading(true);
    try {
      await signInWithGoogle();
      history.push("/app/upload");
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="xs">
      <Box className={classes.container}>
        <Typography variant="h4" className={classes.title}>
          Welcome back
        </Typography>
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
          <Typography variant="body2" align="center" style={{marginTop: '20px'}}>
            Don't have an account?{' '}
            <Link to="/register" className={classes.link}>
              Sign up
            </Link>
          </Typography>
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
        <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />
      </Box>
    </Container>
  );
};

export default LoginScreen;
