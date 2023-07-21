import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText } from '@material-ui/core';
import { Home, Info, ContactMail, Gavel, History } from '@material-ui/icons';
import { Link } from 'react-router-dom';
import { makeStyles } from '@material-ui/core/styles';

interface SidebarProps {
    darkMode: boolean;
}

const useStyles = makeStyles((theme) => ({
    drawer: {
      background: (props: SidebarProps) => (props.darkMode ? 'rgb(66, 66, 66)' : '#16e9e0'),
      width: '230px'
    },
    listItemText: {
        color: (props: SidebarProps) => (props.darkMode ? 'white' : 'black')
    }
}));

const Sidebar: React.FC<SidebarProps> = ({ darkMode }) => {
  const classes = useStyles({ darkMode });
  return (
    <Drawer variant="permanent" anchor="left" classes={{paper: classes.drawer}}>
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
