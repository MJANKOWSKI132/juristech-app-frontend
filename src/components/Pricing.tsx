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
                    <Box width='33%'>
                        <Price />
                    </Box>
                    <Box width='33%'>
                        <Price />
                    </Box>
                    <Box width='34%'>
                        <Price />
                    </Box>
                </Box>
            </Box>
        </Box>
    )
}

export default Pricing