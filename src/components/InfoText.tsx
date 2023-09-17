import React from 'react';
import { Typography, makeStyles, Theme, Box } from '@material-ui/core';
import InfoOutlined from '@material-ui/icons/InfoOutlined';
import ErrorOutlined from '@material-ui/icons/ErrorOutlined';

const useStyles = makeStyles((theme: Theme) => ({
  container: {
    display: 'flex',
    alignItems: 'center',
    marginTop: '10px',
    justifyContent: 'center'
  },
  infoColor: {
    color: theme.palette.info.main,
  },
  errorColor: {
    color: theme.palette.error.main,
  },
}));

interface InfoTextProps {
  isError: boolean;
  message: string;
}

const InfoText: React.FC<InfoTextProps> = ({ isError, message }) => {
  const classes = useStyles();

  return (
    <Box className={classes.container}>
      {isError ? <ErrorOutlined className={classes.errorColor}/> : <InfoOutlined className={classes.infoColor}/>}
      <Typography style={{ marginLeft: '10px', textAlign: 'center' }} className={isError ? classes.errorColor : classes.infoColor}>
        {message}
      </Typography>
    </Box>
  );
};

export default InfoText;