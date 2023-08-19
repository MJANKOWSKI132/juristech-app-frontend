import React, { useState } from 'react';
import { Box, TextField, Typography, Button, Container, makeStyles, LinearProgress, Link, IconButton, Tooltip } from '@material-ui/core';
import SendIcon from '@material-ui/icons/Send';
import { ArrowBackIosOutlined, EmailOutlined } from '@material-ui/icons';
import { useHistory } from 'react-router-dom';

const useStyles = makeStyles((theme) => ({
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    },
    textField: {
        marginBottom: theme.spacing(2),
    }
}));

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  const classes = useStyles();

  const handleSubmit = async () => {
    // Implement your forgot password logic here
    console.log(`Sending password reset email to ${email}`);
    // For instance, using your auth context:
    // const { forgotPassword } = useAuth();
    // await forgotPassword(email);
  };

  return (
    <Container maxWidth="xs">
        <Box className={classes.container}>
            <form onSubmit={handleSubmit}>
                <Typography variant="h6" style={{ flexGrow: 1, textAlign: 'center' }}>
                    <IconButton onClick={() => history.push('/login')}>
                        <Tooltip title="Back to login">
                            <ArrowBackIosOutlined style={{marginBottom: '5px'}} />
                        </Tooltip>
                    </IconButton>
                    Forgot Password
                </Typography>
                <TextField
                    label="Email"
                    variant="outlined"
                    className={classes.textField}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    fullWidth
                    error={!!error}
                />
                {loading && <LinearProgress style={{width: '100%', marginBottom: '16px'}} />}
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    startIcon={<EmailOutlined />}
                >
                    Send reset link
                </Button>
            </form>
        </Box>
    </Container>
  );
};

export default ForgotPassword;