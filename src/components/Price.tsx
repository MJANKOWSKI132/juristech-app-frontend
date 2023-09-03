import { Box, Button, Card, CardActions, CardContent, Paper, Theme, Typography, makeStyles } from '@material-ui/core'
import React from 'react'
import CheckOutlinedIcon from '@material-ui/icons/CheckOutlined';

const useStyles = makeStyles((theme: Theme) => ({
    paperHover: {
        '&:hover': {
            scale: 1.08,
            opacity: 1,
            transition: '0.4s',
            border: `1px solid ${theme.palette.success.main}`
        },
        opacity: 0.9,
        cursor: 'pointer',
        height: '100%'
    }
}));

interface PriceProps {
    isFree: boolean;
    planTitle: string;
    planDescription: string;
    planPrice: string;
    planDetailsList: string[]
};

const Price: React.FC<PriceProps> = ({ planTitle, planDescription, planPrice, planDetailsList, isFree }) => {
    const classes = useStyles();

    return (
        <Paper className={classes.paperHover} elevation={3} style={{ marginLeft: '10px', marginRight: '10px' }}>
            <Card style={{ padding: '10px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <CardContent>
                    <Typography variant='h4' gutterBottom>
                        {planTitle}
                    </Typography>
                    <Typography variant="body2" component="p" gutterBottom>
                        {planDescription}
                    </Typography>
                    <Typography variant='h2' gutterBottom>
                        ${planPrice}/mo
                    </Typography>
                    {
                        planDetailsList.map((planDetail, index) => (
                            <Box display="flex" alignItems="center" marginBottom={1}>
                                <CheckOutlinedIcon style={{ marginRight: '10px' }} />
                                <Typography variant="body1" component="p">
                                    {planDetail}
                                </Typography>
                            </Box>
                        ))
                    }
                </CardContent>
                {
                    !isFree &&
                    <CardActions>
                        <Box width='100%' display='flex' justifyContent='center'>
                            <Button color="primary" variant='contained'>Get {planTitle}</Button>
                        </Box>
                    </CardActions>
                }
            </Card>
        </Paper>
    )
}

export default Price