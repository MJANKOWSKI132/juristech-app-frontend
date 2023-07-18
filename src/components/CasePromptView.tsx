import React from 'react';
import { makeStyles, Theme } from '@material-ui/core/styles';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import { Button } from '@material-ui/core';

interface TabPanelProps {
  children?: React.ReactNode;
  index: any;
  value: any;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      style={{width: '90%'}}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: any) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme: Theme) => ({
  root: {
    backgroundColor: theme.palette.background.paper,
    display: 'flex',
    height: '90%',
    width: '90%'
  },
  tabs: {
    borderRight: `1px solid ${theme.palette.divider}`,
  },
}));

const prompts = [
    'Type of Court the case was held at?',
    'Who the plaintiff and defendant’s are (i.e. there names and whether they are the plaintiff/defendant or appellant/respondent)',
    'The area(s) of law covered',
    'The contentious legal issues addressed by the case',
    'The outcome of the case',
    'The reasoning of the judge(s) that form the majority judgement (in dot point form and in a logical sequence in the format of A implies B which',
    'The reasoning of the dissenting judge(s) (in dot point form and in a logical sequence in the format of A implies B which implies C and so on)'
];

const CasePromptsView = () => {
  const classes = useStyles();
  const [value, setValue] = React.useState(0);

  const handleChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    setValue(newValue);
  };

  return (
    <div style={{marginLeft: '200px', marginTop: '20px', width: 'calc(100% - 200px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        <div className={classes.root}>
            <Tabs
                orientation="vertical"
                variant="scrollable"
                value={value}
                onChange={handleChange}
                aria-label="Vertical tabs example"
                className={classes.tabs}
            >
                {
                    prompts.map((_, index) => {
                        return (
                            <Tab style={{width: '20%'}} key={index} label={`Default prompt ${index + 1}`} {...a11yProps(0)} />
                        )
                    })
                }
            </Tabs>
            {
                prompts.map((content, index) => {
                    return (
                        <TabPanel value={value} index={index}>
                            {content}
                        </TabPanel>
                    )
                })
            }
        </div>
        <div style={{width: '50%', display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
            <Button 
                variant="contained" 
                style={{marginRight: '5px' }} 
                onClick={() => {}}
            >
                Add custom
            </Button>
            <Button 
                disabled={true} 
                variant="contained" 
                color="primary" 
                style={{marginLeft: '5px' }}
                onClick={() => {}}
            >
                Remove custom
            </Button>
        </div>
    </div>
  );
}

export default CasePromptsView;
