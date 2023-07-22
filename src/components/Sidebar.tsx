import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText } from '@material-ui/core';
import { Home, Info, ContactMail, Gavel, History, ChevronRight } from '@material-ui/icons';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { createStyles, makeStyles, useTheme, Theme } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import CssBaseline from '@material-ui/core/CssBaseline';
import Typography from '@material-ui/core/Typography';
import Divider from '@material-ui/core/Divider';
import IconButton from '@material-ui/core/IconButton';
import MenuIcon from '@material-ui/icons/Menu';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import InboxIcon from '@material-ui/icons/MoveToInbox';
import MailIcon from '@material-ui/icons/Mail';

const drawerWidth = 230;

interface SidebarProps {
    darkMode: boolean;
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const useStyles = makeStyles((theme) => ({
    drawer: {
      background: (props: SidebarProps) => (props.darkMode ? 'rgb(66, 66, 66)' : '#16e9e0'),
      width: drawerWidth,
      flexShrink: 0,
      whiteSpace: 'nowrap',
    },
    listItemText: {
        color: (props: SidebarProps) => (props.darkMode ? 'white' : 'black')
    },
    root: {
      display: 'flex',
    },
    appBar: {
      zIndex: theme.zIndex.drawer + 1,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
    },
    appBarShift: {
      marginLeft: drawerWidth,
      width: `calc(100% - ${drawerWidth}px)`,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    },
    menuButton: {
      marginRight: 36,
    },
    hide: {
      display: 'none',
    },
    drawerOpen: {
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    },
    drawerClose: {
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
      overflowX: 'hidden',
      width: theme.spacing(7) + 1,
      [theme.breakpoints.up('sm')]: {
        width: theme.spacing(9) + 1,
      },
    },
    toolbar: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: theme.spacing(0, 1),
      // necessary for content to be below app bar
      ...theme.mixins.toolbar,
    },
    content: {
      flexGrow: 1,
      padding: theme.spacing(3),
    },
}));

const Sidebar: React.FC<SidebarProps> = ({ darkMode, sidebarOpen, setSidebarOpen }) => {
  const classes = useStyles({ darkMode, sidebarOpen, setSidebarOpen });
  const theme = useTheme();

  const handleDrawerOpen = () => {
    setSidebarOpen(true);
  };

  const handleDrawerClose = () => {
    setSidebarOpen(false);
  };

  return (
    <Drawer 
      variant="permanent"
      className={clsx(classes.drawer, {
        [classes.drawerOpen]: sidebarOpen,
        [classes.drawerClose]: !sidebarOpen,
      })}
      classes={{
        paper: clsx({
          [classes.drawerOpen]: sidebarOpen,
          [classes.drawerClose]: !sidebarOpen,
        }),
      }}
    >
      <div className={classes.toolbar}>
        {
          sidebarOpen ?
          <IconButton onClick={handleDrawerClose}>
            <ChevronLeftIcon />
          </IconButton> :
          <IconButton onClick={handleDrawerOpen}>
            <ChevronRightIcon />
          </IconButton>
        }
      </div>
      <Divider />
      <List>
        <ListItem button component={Link} to="/">
          <ListItemIcon classes={{root: classes.listItemText}}>
            <Home />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Home" />
        </ListItem>
        <ListItem button component={Link} to="/app/prompts">
        <ListItemIcon classes={{root: classes.listItemText}}>
            <Gavel />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Add case prompts" />
        </ListItem>
        <ListItem button component={Link} to="/app/about">
        <ListItemIcon classes={{root: classes.listItemText}}>
            <Info />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="About" />
        </ListItem>
        <ListItem button component={Link} to="/app/contact">
        <ListItemIcon classes={{root: classes.listItemText}}>
            <ContactMail />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Contact" />
        </ListItem>
        <ListItem button component={Link} to="/app/history">
        <ListItemIcon classes={{root: classes.listItemText}}>
            <History />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="History" />
        </ListItem>
      </List>
    </Drawer>
  );
};

export default Sidebar;
