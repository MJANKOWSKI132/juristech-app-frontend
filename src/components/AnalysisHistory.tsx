import React, { useState, useEffect } from 'react'
import { Theme, createStyles, makeStyles } from '@material-ui/core/styles';
import Accordion from '@material-ui/core/Accordion';
import AccordionSummary from '@material-ui/core/AccordionSummary';
import AccordionDetails from '@material-ui/core/AccordionDetails';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Typography from '@material-ui/core/Typography';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { auth, firestore } from '../firebase'
import { User } from 'firebase/auth';
import { Backdrop, CircularProgress, Grid, LinearProgress } from '@material-ui/core';
import { IAnalysisJobHistory } from '../models/analysis-job-history';
import "../index.css";
import { generateRandomKey } from '../utils/generate-random-key';
import formatDate from '../utils/format-date';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    backdrop: {
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
    },
    smallText: {
        fontSize: '0.7rem', // Adjust the font size as per your requirement
    },
  }),
);

const AnalysisHistory = () => {
    const [history, setHistory] = useState<IAnalysisJobHistory[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    const classes = useStyles();

    const retrieveHistory = async (user: User | null) => {
        if (!user)
            return;
        setLoading(true);
        try {
            const q = query(
                collection(firestore, 'CASE_STUDY_ANALYSIS_JOBS'), 
                where('userId', '==', user.uid), 
                where('status', '==', 'COMPLETED'),
                orderBy('timeStarted', 'desc')
                // TODO: orderBy prompt order
            );
            const querySnapshot = await getDocs(q);

            const allJobs = querySnapshot.docs.map(doc => {
                const data = doc.data();   
                const date = (data.timeFinished as Timestamp).toDate();
                return {
                    id: doc.id, 
                    userId: data.userId,
                    result: data.result,
                    timeFinishedStr: formatDate(date),
                    timeStarted: data.timeStarted,
                    caseIdentifier: data.caseIdentifier,
                    customPromptsAnswers: [],
                    linkId: data.linkId
                } as IAnalysisJobHistory
            });
            const mainJobs = allJobs.filter(job => !job.linkId);
            for (const job of allJobs) {
                if (!job.linkId)
                    continue;
                const correspondingMainJob = mainJobs.find(mainJob => mainJob.id === job.linkId);
                if (!correspondingMainJob) {
                    throw new Error(`Could not find a corresponding main job with ID: ${job.linkId}`);
                }
                correspondingMainJob.customPromptsAnswers ||= [];
                correspondingMainJob.customPromptsAnswers.push(job.result);
            }
            setHistory(mainJobs);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setInitialLoading(false);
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

    if (initialLoading) {
        return (
          <div style={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h4" style={{ textAlign: 'center' }}>
                Loading case analysis history...
              </Typography>
              <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
            </div>
          </div>
        );
    }

    return (
        <>
            <div style={{width: '100%', height: '100vh', overflowY: 'auto', display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
                <div style={{width: '100%', height: '100%', paddingLeft: '10px', paddingRight: '10px'}}>
                    {
                        history.map((job, jobIdx) => {
                            // const jobSplit = job.result.split("\n");
                            return (
                                <Accordion key={job.id}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                        aria-label="Expand"
                                        aria-controls="additional-actions1-content"
                                        id="additional-actions1-header"
                                    >
                                        <Grid container alignItems="center">
                                            <Grid item>
                                                <FormControlLabel
                                                    aria-label="Acknowledge"
                                                    onClick={(event) => event.stopPropagation()}
                                                    onFocus={(event) => event.stopPropagation()}
                                                    control={<Checkbox />}
                                                    label={job.caseIdentifier}
                                                />
                                            </Grid>
                                            <Grid item style={{ marginLeft: 'auto' }}>
                                                <FormControlLabel
                                                    aria-label="Acknowledge"
                                                    control={<Typography className={classes.smallText}>{job.timeFinishedStr}</Typography>}
                                                    label=''
                                                />
                                            </Grid>
                                        </Grid>  
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography color="textSecondary">
                                            {/* {jobSplit.map((line, index) => {
                                                const lineSplit = line.split(':');
                                                if (lineSplit.length === 0) {
                                                    return (
                                                        <React.Fragment key={generateRandomKey()}>
                                                            
                                                        </React.Fragment>
                                                    )
                                                }
                                                if (lineSplit.length === 1) {
                                                    return (
                                                        <div className="question-answer" key={generateRandomKey()}>
                                                            {lineSplit[0]}
                                                            <br />
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <React.Fragment key={generateRandomKey()}>
                                                        <div className="question-answer">
                                                            <strong style={{fontSize: '18px'}}>{lineSplit[0]}</strong>: {lineSplit.slice(1).map((text, indentIdx) => {
                                                                return (
                                                                    text.split('\n').map(txt => {
                                                                        return (
                                                                            <React.Fragment key={generateRandomKey()}>
                                                                                {txt}
                                                                                <br />
                                                                            </React.Fragment> 
                                                                        )
                                                                    })

                                                                )
                                                            })}
                                                        </div>
                                                        {
                                                            index !== jobSplit.length - 1 &&
                                                            <>
                                                                <br />
                                                                <hr />
                                                                <br />
                                                            </>
                                                        }
                                                    </React.Fragment>
                                                );
                                            })} */}
                                            <>
                                                {job.result.split('\n').map((txt, txtIdx) => {
                                                    return (
                                                        <>
                                                            {txt}
                                                            <br />
                                                            {/* {txt.split('\n').map((txt2, txt2Idx) => {
                                                                // if (txt2Idx === 0) {
                                                                //     return (
                                                                //         <>
                                                                //             <strong>{txt2}</strong>
                                                                //             <br />
                                                                //         </>
                                                                //     )
                                                                // }
                                                                return (
                                                                    <>
                                                                        {txt2}
                                                                        <br />
                                                                        <br />
                                                                    </>
                                                                )
                                                            })} */}
                                                        </>
                                                    )
                                                })}
                                                <hr />
                                                {
                                                    job.customPromptsAnswers.map((customAnswer, customAnswerIndex) => {
                                                        return (
                                                            <>
                                                                {customAnswer}
                                                                <br />
                                                                <br />
                                                                <hr />
                                                            </>
                                                        )
                                                    })
                                                }
                                            </>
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