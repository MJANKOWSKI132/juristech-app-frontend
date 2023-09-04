import { Badge, Box, Button, Card, CardActions, CardContent, Grid, Paper, Theme, Tooltip, Typography, makeStyles } from '@material-ui/core'
import React from 'react'
import CheckOutlinedIcon from '@material-ui/icons/CheckOutlined';
import { ISubscription } from '../models/subscription';
import { DateRangeOutlined, VerifiedUserOutlined } from '@material-ui/icons';

const useStyles = makeStyles((theme: Theme) => ({
    paperHover: {
        '&:hover': {
            scale: 1.08,
            opacity: 1,
            transition: '0.4s',
            border: `1px solid ${theme.palette.success.main}`
        },
        opacity: 0.9,
        height: '100%'
    }
}));

interface PriceProps {
    isFree: boolean;
    planTitle: string;
    planDescription: string;
    planPrice: string;
    planDetailsList: string[];
    subscription: ISubscription | null;
};

const Price: React.FC<PriceProps> = ({ planTitle, planDescription, planPrice, planDetailsList, isFree, subscription }) => {
    const classes = useStyles();

    return (
        <Paper className={classes.paperHover} elevation={3} style={{ marginLeft: '10px', cursor: !isFree && !subscription ? 'pointer' : 'initial', marginRight: '10px' }}>
            <Card style={{ padding: '10px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <CardContent>
                    <Typography variant='h5' gutterBottom>
                        {planTitle}
                    </Typography>
                    <Typography variant="body2" component="p" gutterBottom>
                        {planDescription}
                    </Typography>
                    <Typography variant='h4' gutterBottom>
                        ${planPrice}/mo
                    </Typography>
                    {
                        planDetailsList.map((planDetail, index) => (
                            <Box display="flex" alignItems="center" marginBottom={1}>
                                <CheckOutlinedIcon style={{ marginRight: '10px' }} />
                                <Typography variant="body2" component="p">
                                    {planDetail}
                                </Typography>
                            </Box>
                        ))
                    }
                </CardContent>
                {
                    (!isFree && !subscription) &&
                    <CardActions>
                        <Box width='100%' display='flex' justifyContent='center'>
                            <Button color="primary" variant='contained'>Get {planTitle}</Button>
                        </Box>
                    </CardActions>
                }
                {
                    !!subscription && 
                    <Box display='flex' justifyContent='center' flexDirection='column'>
                        <Box display='flex' justifyContent='center'>
                            <VerifiedUserOutlined />
                            <Tooltip title="The date when your subscription will be renewed.">
                                <Typography variant='body1' style={{ marginLeft: 8 }}>
                                    Subscribed
                                </Typography>
                            </Tooltip>
                        </Box>
                        <Box display='flex' marginTop='10px' justifyContent='center'>
                            <DateRangeOutlined />
                            <Tooltip title="The date when your subscription will be renewed.">
                                <Typography variant='body1' style={{ marginLeft: 8 }}>
                                    Renewal Date: {new Date(subscription?.current_period_end * 1000).toLocaleDateString()}
                                </Typography>
                            </Tooltip>
                        </Box>
                    </Box>
                }
            </Card>
        </Paper>
    )
}

export default Price