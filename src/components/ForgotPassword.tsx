import React, { useState } from 'react';
import { Box, TextField, Typography, Button, Container, makeStyles, LinearProgress, Link, IconButton, Tooltip } from '@material-ui/core';
import SendIcon from '@material-ui/icons/Send';
import { ArrowBackIosOutlined, EmailOutlined } from '@material-ui/icons';
import { useHistory } from 'react-router-dom';
import CustomDialog from './CustomDialog';
import { useAuth } from '../AuthProvider';
import showSnackbar from '../utils/show-snackbar';

const useStyles = makeStyles((theme) => ({
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '444px'
    },
    textField: {
        marginBottom: theme.spacing(2),
    }
}));

interface ForgotPasswordProps {
    onSubmit: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onSubmit }) => {
    const [email, setEmail] = useState<string>('');
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const history = useHistory();

    const [modalOpen, setModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalTitle, setModalTitle] = useState('');

    const classes = useStyles();

    const { forgotPassword } = useAuth();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!email || email.trim() === "") {
            setError(true);
            setModalTitle('Error');
            setModalContent('Email cannot be empty')
            setModalOpen(true);
            return;
        }
        setLoading(true);
        try {
            await forgotPassword(email);
            setEmail('');
            onSubmit();
        } catch (error) {
            console.error(error);
            showSnackbar('An error occurred whilst sending the verification email.', 'error', false, 3000);
        } finally {
            setLoading(false);
        }
    };

    const onChangeEmail = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
        setError(false);
        setEmail(e.target.value);
    }

    return (
        <Container maxWidth="xs">
            <Box className={classes.container}>
                <form onSubmit={e => handleSubmit(e)}>
                    <Box display="flex">
                        <IconButton onClick={() => history.push('/login')}>
                            <Tooltip title="Back to login">
                                <ArrowBackIosOutlined />
                            </Tooltip>
                        </IconButton>
                        <Box display="flex" justifyContent="center" alignItems="center" flexGrow={1}>
                            <Typography variant="h6" style={{ paddingRight: '20px' }}>
                                Forgot Password
                            </Typography>
                        </Box>
                    </Box>
                    <TextField
                        label="Email"
                        variant="outlined"
                        className={classes.textField}
                        value={email}
                        onChange={onChangeEmail}
                        fullWidth
                        error={!!error}
                    />
                    <LinearProgress 
                        style={{ marginBottom: loading ? '16px' : '0px', width: '444px', visibility: loading ? 'visible' : 'hidden' }} 
                    />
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
            <CustomDialog 
                open={modalOpen} 
                content={modalContent} 
                title={modalTitle} 
                setOpen={setModalOpen} 
                onProceed={() => setModalOpen(false)} 
            />
        </Container>
    );
};

export default ForgotPassword;