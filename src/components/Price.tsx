import { Button, Card, CardActions, CardContent, Paper, Theme, Typography, makeStyles } from '@material-ui/core'
import React from 'react'

const useStyles = makeStyles((theme: Theme) => ({
    paperHover: {
        '&:hover': {
            scale: 1.08,
            opacity: 1,
            transition: '0.4s',
            border: `1px solid ${theme.palette.success.main}`
        },
        opacity: 0.9,
        cursor: 'pointer'
    }
}));

const Price: React.FC = () => {
    const classes = useStyles();

    return (
        <Paper className={classes.paperHover} elevation={3} style={{ marginLeft: '10px', marginRight: '10px' }}>
            <Card style={{ padding: '10px' }}>
                <CardContent>
                    <Typography variant='h4' gutterBottom>
                        Free
                    </Typography>
                    <Typography variant="body2" component="p" gutterBottom>
                        10 case studies per month
                    </Typography>
                    <Typography variant='h2' gutterBottom>
                        $20/mo
                    </Typography>
                    <ul>
                        <li>Dot point 1</li>
                        <li>Dot point 2</li>
                        <li>Dot point 3</li>
                    </ul>
                </CardContent>
                <CardActions>
                    <Button color="primary" variant='contained'>Get Plus</Button>
                </CardActions>
            </Card>
        </Paper>
    )
}

export default Price