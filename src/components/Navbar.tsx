import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Switch } from '@material-ui/core';
import { Brightness4 as Brightness4Icon, Brightness7 as Brightness7Icon } from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';

type NavbarProps = {
  darkMode: boolean;
  toggleDarkMode: () => void;
};

const useStyles = makeStyles((theme) => ({
    listItemText: {
        color: (props: NavbarProps) => (props.darkMode ? 'white' : 'black')
    }
}));

const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode }) => {
  const classes = useStyles({darkMode, toggleDarkMode});
  return (
    <AppBar position="static" style={{background: darkMode ? 'rgb(66,66,66)' : '#16e9e0'}}>
      <Toolbar>
        <Typography variant="h6" component="div" style={{ flexGrow: 1 }}>
          My App
        </Typography>
        <IconButton classes={{root: classes.listItemText}} color="inherit" onClick={toggleDarkMode}>
          {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;