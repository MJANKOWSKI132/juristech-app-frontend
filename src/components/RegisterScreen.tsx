import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  makeStyles,
} from '@material-ui/core';
import { useAuth } from '../AuthProvider';
import { Link, useHistory } from 'react-router-dom';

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

  const handleUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (username.trim() === '') {
        window.alert("Error, username must not be empty!"); // TODO: replace with MUI modal
        return;
    }
    if (password.trim() === '') {
        window.alert("Error, password must not be empty!"); // TODO: replace with MUI modal
        return;
    }
    try {
        await signUp(username, password);
        history.push("/login");
    } catch (error) {
        console.error(error); // TODO: replace with MUI modal informing user of registration error
    }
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
          />
          <TextField
            label="Password"
            variant="outlined"
            type="password"
            className={classes.textField}
            value={password}
            onChange={handlePasswordChange}
            fullWidth
          />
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
      </Box>
    </Container>
  );
};

export default RegisterScreen;
