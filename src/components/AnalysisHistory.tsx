import React, { useState, useEffect } from 'react'
import { Theme, createStyles, makeStyles } from '@material-ui/core/styles';
import Accordion from '@material-ui/core/Accordion';
import AccordionSummary from '@material-ui/core/AccordionSummary';
import AccordionDetails from '@material-ui/core/AccordionDetails';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Typography from '@material-ui/core/Typography';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, firestore } from '../firebase'
import { User } from 'firebase/auth';
import { Backdrop, CircularProgress } from '@material-ui/core';

type JobStatus = 'PENDING' | 'FAILED' | 'IN_PROGRESS' | 'COMPLETED'

interface AnalysisJobHistory {
    id: string;
    userId: string;
    result: string;
    timeStarted: Date;
    timeFinished: Date;
    failureReason: string;
    status: JobStatus;
    caseIdentifier: string;
}

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    backdrop: {
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
    },
  }),
);

const AnalysisHistory = () => {
    const [history, setHistory] = useState<AnalysisJobHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    const classes = useStyles();

    const retrieveHistory = async (user: User | null) => {
        if (!user)
            return;
        setLoading(true);
        try {
            const q = query(collection(firestore, 'CASE_STUDY_ANALYSIS_JOBS'), where('userId', '==', user.uid), where('status', '==', 'COMPLETED'));
            const querySnapshot = await getDocs(q);

            setHistory(querySnapshot.docs.map(doc => ({id: doc.id, ...doc.data()})) as AnalysisJobHistory[])
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!auth.currentUser?.uid)
            return;
        retrieveHistory(currentUser);
    }, [currentUser]);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async user => {
            if (!user)
                return;
            setCurrentUser(user);
        })
        return unsubscribe;
    })

    return (
        <>
            <div style={{marginLeft: '230px', width: 'calc(100% - 230px)', height: '100vh', display: 'flex', justifyContent: 'center', marginTop: '20px'}}>
                <div style={{width: '100%', paddingLeft: '10px', paddingRight: '10px'}}>
                    {
                        history.map(job => {
                            return (
                                <Accordion key={job.id}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                        aria-label="Expand"
                                        aria-controls="additional-actions1-content"
                                        id="additional-actions1-header"
                                    >
                                        <FormControlLabel
                                            aria-label="Acknowledge"
                                            onClick={(event) => event.stopPropagation()}
                                            onFocus={(event) => event.stopPropagation()}
                                            control={<Checkbox />}
                                            label={job.caseIdentifier}
                                        />
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography color="textSecondary">
                                            {job.result}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            )
                        })
                    }
                </div>
            </div>
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    )
}

export default AnalysisHistory