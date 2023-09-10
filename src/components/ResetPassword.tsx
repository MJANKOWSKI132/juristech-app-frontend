import {
    Box,
    Button,
    Container,
    IconButton,
    InputAdornment,
    LinearProgress,
    TextField,
    Typography,
    makeStyles,
  } from '@material-ui/core';
import { ArrowBackIosOutlined, EmailOutlined, VisibilityOffOutlined, VisibilityOutlined } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
import CustomDialog from './CustomDialog';
import { useHistory, useLocation } from 'react-router-dom';
import LockOutlinedIcon from '@material-ui/icons/LockOutlined';
import { confirmPasswordReset } from 'firebase/auth';
import { useAuth } from '../AuthProvider';
import showSnackbar from '../utils/show-snackbar';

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
    }
}));

const ResetPassword: React.FC = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState(false);
    const [confirmPasswordError, setConfirmPasswordError] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalTitle, setModalTitle] = useState('');
    const history = useHistory();
    const location = useLocation();
    const { auth } = useAuth();

    const handleClickShowPassword = () => setShowPassword(prev => !prev);
    const handleClickShowConfirmPassword = () => setShowConfirmPassword(prev => !prev);

    const [oobCode, setOobCode] = useState('');

    const classes = useStyles();
    
    const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordError(false);
        setConfirmPasswordError(false);
        setPassword(event.target.value);
    };

    useEffect(() => {
        const queryString = window.location.search;
        const params = new URLSearchParams(queryString);
        if (!params.has('oobCode') || !params.has('mode'))
            return;
        const oobCode = params.get('oobCode')!;
        const mode = params.get('mode')!;
        if (mode !== 'resetPassword') {
            history.push('/login');
            return;
        }
        if (!oobCode || oobCode.trim() === "") {
            history.push('/login');
            return;
        }
        setOobCode(oobCode);
    }, [location])

    const handleConfirmPasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordError(false);
        setConfirmPasswordError(false);
        setConfirmPassword(event.target.value)
    }

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        event.stopPropagation();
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
            await confirmPasswordReset(auth, oobCode, password);
            showSnackbar('Successfully reset password', 'success', false, 5000);
            history.push('/login');
        } catch (error: any) {
            console.error(error);
            showSnackbar('Password reset unsuccessful', 'error', false, 5000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs">
        <Box className={classes.container}>
            <form onSubmit={handleSubmit}>
                <Typography variant="h6" style={{ textAlign: 'center', marginBottom: '10px' }}>
                    Reset password
                </Typography>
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
                    startIcon={<LockOutlinedIcon />}
                >
                    Reset password
                </Button>
            </form>
            <Button
                type="submit"
                variant="outlined"
                color="default"
                fullWidth
                style={{
                marginTop: '15px'
                }}
                startIcon={<ArrowBackIosOutlined />}
                onClick={() => history.push('/login')}
            >
                Back
            </Button>
            {modalOpen && <CustomDialog open={modalOpen} content={modalContent} title={modalTitle} setOpen={setModalOpen} onProceed={() => setModalOpen(false)} />}
        </Box>
        </Container>
    )
}

export default ResetPassword