import { Box, Button, Card, CardActions, CardContent, Paper, Typography, makeStyles } from '@material-ui/core'
import React from 'react'
import Price from './Price';

const useStyles = makeStyles({

});

const Pricing: React.FC = () => {
    const classes = useStyles();
    
    return (
        <Box display='flex' flexDirection='column' justifyContent='center' alignItems='center' width='100%' height='calc(100vh - 64px)'>
            <Box height='30vh'>
                <Box>
                    <Typography style={{ textAlign: 'center' }} variant='h2'>Start using JurisTech for free!</Typography>
                    <Typography style={{ textAlign: 'center', marginTop: '10px' }} variant='h5'>Switch to JurisTech plus for unlimited use of all features</Typography>
                </Box>
                <Box display='flex' justifyContent='space-between' width='100%' marginTop='20px'>
                    <Box width='50%'>
                        <Price
                            isFree
                            planTitle='Free'
                            planDescription='Use JurisTech for free'
                            planPrice='0'
                            planDetailsList={[
                                '10 case study analysis per month',
                                '50 chat messages per month'
                            ]}
                        />
                    </Box>
                    <Box width='50%'>
                        <Price
                            isFree={false}
                            planTitle='Plus'
                            planDescription='Full access'
                            planPrice='10'
                            planDetailsList={[
                                'Unlimited case study analysis per month',
                                'Unlimited chat messages per month',
                                'Early access to new features',
                                'Ad-free experience'
                            ]}
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    )
}

export default Pricing