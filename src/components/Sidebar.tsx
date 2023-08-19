import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText } from '@material-ui/core';
import { Add, History  } from '@material-ui/icons';
import HomeOutlinedIcon from '@material-ui/icons/HomeOutlined';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';
import ContactMailOutlinedIcon from '@material-ui/icons/ContactMailOutlined';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import {  makeStyles } from '@material-ui/core/styles';
import Divider from '@material-ui/core/Divider';
import IconButton from '@material-ui/core/IconButton';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';

const drawerWidth = 230;

interface SidebarProps {
    darkMode: boolean;
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const useStyles = makeStyles((theme) => ({
    drawer: {
      width: drawerWidth,
      flexShrink: 0,
      whiteSpace: 'nowrap'
    },
    listItemText: {
        color: (props: SidebarProps) => (props.darkMode ? 'white' : 'black')
    },
    root: {
      display: 'flex',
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
    sidebarTab: {
      marginBottom: '2px',
      borderRadius: (props: SidebarProps) => (props.sidebarOpen ? '0px 5px 5px 0px' : '0px 0px 0px 0px') 
    }
}));

const Sidebar: React.FC<SidebarProps> = ({ darkMode, sidebarOpen, setSidebarOpen }) => {
  const classes = useStyles({ darkMode, sidebarOpen, setSidebarOpen });

  const handleDrawerOpen = () => {
    setSidebarOpen(true);
  };

  const handleDrawerClose = () => {
    setSidebarOpen(false);
  };

  const location = useLocation();

  const isTabSelected = (route: string) => location.pathname === route;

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
      PaperProps={{
        style: {
          backgroundColor: darkMode ? '#151A1D' : '#F7F8F9'
        }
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
        <ListItem style={{borderLeft: isTabSelected("/app/upload") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} button selected={isTabSelected("/app/upload")} className={classes.sidebarTab} component={Link} to="/app/upload">
          <ListItemIcon classes={{root: classes.listItemText}}>
            <HomeOutlinedIcon />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Home" />
        </ListItem>
        <ListItem style={{borderLeft: isTabSelected("/app/prompts") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/prompts")} className={classes.sidebarTab} button component={Link} to="/app/prompts">
          <ListItemIcon classes={{root: classes.listItemText}}>
            <Add/>
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Add" />
        </ListItem>
        <ListItem style={{borderLeft: isTabSelected("/app/about") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} selected={isTabSelected("/app/about")} className={classes.sidebarTab} button component={Link} to="/app/about">
          <ListItemIcon classes={{root: classes.listItemText}}>
            <InfoOutlinedIcon />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="About" />
        </ListItem>
        <ListItem style={{borderLeft: isTabSelected("/app/contact") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/contact")} button component={Link} to="/app/contact">
          <ListItemIcon classes={{root: classes.listItemText}}>
            <ContactMailOutlinedIcon />
          </ListItemIcon>
          <ListItemText classes={{primary: classes.listItemText}} primary="Contact" />
        </ListItem>
        <ListItem style={{borderLeft: isTabSelected("/app/history") && sidebarOpen ? `2px solid ${darkMode ? 'white' : 'black'}` : ''}} className={classes.sidebarTab} selected={isTabSelected("/app/history")} button component={Link} to="/app/history">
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
