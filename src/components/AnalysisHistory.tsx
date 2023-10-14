import React, { useState, useEffect } from 'react'
import { Theme, alpha, createStyles, makeStyles, withStyles } from '@material-ui/core/styles';
import Typography from '@material-ui/core/Typography';
import { collection, query, getDocs, Timestamp, orderBy, doc, updateDoc } from 'firebase/firestore';
import { firestore } from '../firebase'
import { User } from 'firebase/auth';
import { Backdrop, Box, CircularProgress, Collapse, Grid, IconButton, LinearProgress, Paper, SvgIcon, SvgIconProps, Tooltip } from '@material-ui/core';
import "../index.css";
import formatDate from '../utils/format-date';
import { TreeItem, TreeItemProps, TreeView } from '@material-ui/lab';
import { TransitionProps } from '@material-ui/core/transitions';
import { useSpring, animated } from 'react-spring';
import Lottie from 'react-lottie';
import noCaseStudySelectedData from '../lottie/no-case-study-selected.json';
import { defaultOptions } from '../utils/default-lottie-options';
import { useSelector } from 'react-redux';
import { RootState } from '../reducers';
import { useHistory, useLocation } from 'react-router-dom';
import { EditOutlined } from '@material-ui/icons';
import FormDialog from './FormDialog';
import showSnackbar from '../utils/show-snackbar'; 
import { useAuth } from '../AuthProvider';
import getAppID from '../utils/get-app-id';
import { IDefaultCaseStudyAnalysisResult } from '../models/default-case-study-analysis-result';
import { ICustomCaseStudyAnalysisResult } from '../models/custom-case-study-analysis-result';
import X2JS from 'x2js';
import { IEntireDocument } from '../models/entire-document';
import { IQuestionAnswerPair } from '../models/question-answer-pair';
import authorisedRequest from '../utils/authorisedRequest';

const x2js = new X2JS();

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    backdrop: {
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
    },
    smallText: {
        fontSize: '0.7rem', // Adjust the font size as per your requirement
    }
  }),
);

function TransitionComponent(props: TransitionProps) {
    const style = useSpring({
      from: { opacity: 0, transform: 'translate3d(20px,0,0)' },
      to: { opacity: props.in ? 1 : 0, transform: `translate3d(${props.in ? 0 : 20}px,0,0)` },
    });
  
    return (
      <animated.div style={style}>
        <Collapse {...props} />
      </animated.div>
    );
  }

  const StyledTreeItem = withStyles((theme: Theme) =>
    createStyles({
        iconContainer: {
            '& .close': {
                opacity: 0.3,
            },
            },
            group: {
            marginLeft: 7,
            paddingLeft: 18,
            borderLeft: `1px dashed ${alpha(theme.palette.text.primary, 0.4)}`,
        },
    }),
)((props: TreeItemProps) => <TreeItem {...props} TransitionComponent={TransitionComponent} />);

function MinusSquare(props: SvgIconProps) {
    return (
      <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
      </SvgIcon>
    );
  }
  
  function PlusSquare(props: SvgIconProps) {
    return (
      <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
      </SvgIcon>
    );
  }
  
  function CloseSquare(props: SvgIconProps) {
    return (
      <SvgIcon className="close" fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M17.485 17.512q-.281.281-.682.281t-.696-.268l-4.12-4.147-4.12 4.147q-.294.268-.696.268t-.682-.281-.281-.682.294-.669l4.12-4.147-4.12-4.147q-.294-.268-.294-.669t.281-.682.682-.281.696 .268l4.12 4.147 4.12-4.147q.294-.268.696-.268t.682.281 .281.669-.294.682l-4.12 4.147 4.12 4.147q.294.268 .294.669t-.281.682zM22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0z" />
      </SvgIcon>
    );
  }

const VERBOSE_TEXT = ' - be very verbose and detailed when answering, also cite the pages you referenced when answering in the following manner e.g. [P1] if the information was retrieved just from Page 1 or alternatively [P1, P3] if the information was retrieved from Page 1 and Page 3.';

const AnalysisHistory = () => {
    const [history, setHistory] = useState<IDefaultCaseStudyAnalysisResult[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [selectedAnswer, setSelectedAnswer] = useState<IEntireDocument | undefined>(undefined);
    const [selectedAnswerTitle, setSelectedAnswerTitle] = useState('');
    const [expandedNodes, setExpandedNodes] = useState(['-1']);
    const [selectedNodes, setSelectedNodes] = useState([] as string[]);

    const [formDialogOpen, setFormDialogOpen] = useState(false);
    const [formDialogTitle, setFormDialogTitle] = useState('');
    const [formDialogContent, setFormDialogContent] = useState('');
    const [formDialogHasError, setFormDialogHasError] = useState(false);
    const [formDialogHelperText, setFormDialogHelperText] = useState('');
    const [formDialogInitialValue, setFormDialogInitialValue] = useState('');
    const [formDialogProceedText, setFormDialogProceedText] = useState('');
    const [formDialogContentPlaceholder, setFormDialogContentPlaceholder] = useState('');

    const [currentSelectedJobId, setCurrentSelectedJobId] = useState('');

    const location = useLocation();
    const routeHistory = useHistory();

    const classes = useStyles();

    const { caseIdentifier } = useSelector((state: RootState) => state.caseStudyAnalysis);

    const { user } = useAuth();

    const initExpandedNodes = (mainJobs: IDefaultCaseStudyAnalysisResult[]) => {
        if (!mainJobs)
            return;
        const queryString = location.search;
        const params = new URLSearchParams(queryString);
        if (!params.has('expanded')) {
            return;
        }
        if (!params.has('customAnswerId')) {
            const matchingMainJobIdx = mainJobs.findIndex(mainJob => mainJob.id === params.get('expanded'));
            if (matchingMainJobIdx === -1) {
                return;
            }
            setSelectedAnswer(mainJobs[matchingMainJobIdx].parsedContent)
            setSelectedAnswerTitle(`Default case summary for ${mainJobs[matchingMainJobIdx].caseIdentifier}`)
            setExpandedNodes(prev => ['-1', `${matchingMainJobIdx}`])
            setSelectedNodes([`${matchingMainJobIdx}`])
        } else {
            const matchingMainJobIndex = mainJobs.findIndex(mainJob => mainJob.id === params.get('expanded'));
            if (matchingMainJobIndex === -1) {
                return;
            }
            const customResultIndex = mainJobs[matchingMainJobIndex].customResults.findIndex(customJob => customJob.id === params.get('customAnswerId'));
            if (customResultIndex === -1) {
                setSelectedAnswer(mainJobs[matchingMainJobIndex].parsedContent)
                setSelectedAnswerTitle(`Default case summary for ${mainJobs[matchingMainJobIndex].caseIdentifier}`)
                setSelectedNodes([`${matchingMainJobIndex}`])
                setExpandedNodes(prev => ['-1', `${matchingMainJobIndex}`])
            } else {
                setSelectedAnswer(mainJobs[matchingMainJobIndex].customResults[customResultIndex].parsedContent)
                setSelectedAnswerTitle(`Answer to: ${mainJobs[matchingMainJobIndex]!.customResults![customResultIndex].prompt.replaceAll(VERBOSE_TEXT, '')}`)
                setExpandedNodes(prev => ['-1', `${matchingMainJobIndex}`])
                setSelectedNodes([`${matchingMainJobIndex}-${customResultIndex + 1}`])
            }

        }
    }

    const setQueryParams = (keyValuesToSet: { [key: string]: string }, ...keysToDelete: string[]) => {
        const params = new URLSearchParams(location.search);
        for (const [key, value] of Object.entries(keyValuesToSet)) {
            params.set(key, value);
        }
        for (const key of keysToDelete) {
            if (!params.has(key))
                continue;
            params.delete(key);
        }
        routeHistory.replace({ ...location, search: params.toString() });
    }

    const retrieveHistory = async (user: User | null) => {
        if (!user)
            return;
        setLoading(true);
        try {
            const appId = await getAppID(user);
            const userDocRef = doc(firestore, 'USERS', appId);
            const defaultCaseStudyAnalysisResultsCollectionRef = collection(userDocRef, 'CASE_STUDY_ANALYSIS_RESULTS');
            const q = query(
                defaultCaseStudyAnalysisResultsCollectionRef,
                orderBy('timeFinished', 'desc')
            );
            const defaultCaseStudyAnalysisDocs = await getDocs(q);
            const newHistory = [] as IDefaultCaseStudyAnalysisResult[];
            for (const defaultCaseStudyAnalysisDoc of defaultCaseStudyAnalysisDocs.docs) {
                const customCaseStudyAnalysisResultsCollectionRef = collection(defaultCaseStudyAnalysisDoc.ref, 'CUSTOM_CASE_STUDY_ANALYSIS_RESULTS');
                const customCaseStudyAnalysisResultDocs = await getDocs(customCaseStudyAnalysisResultsCollectionRef);
                const customCaseStudyAnalysisResultDocsData = customCaseStudyAnalysisResultDocs.docs.map(doc => {
                    const docData = doc.data();
                    const timeFinishedAsDate = (docData.timeFinished as Timestamp).toDate();
                    return {
                        ...docData,
                        id: doc.id,
                        timeStarted: (docData.timeStarted as Timestamp).toDate(),
                        timeFinished: timeFinishedAsDate,
                        timeFinishedStr: formatDate(timeFinishedAsDate),
                        parsedContent: ((x2js.xml2js(`<EntireDocument>${docData.content}</EntireDocument>`) as any).EntireDocument) as IEntireDocument,
                        content: ''
                    } as ICustomCaseStudyAnalysisResult;
                });

                const docData = defaultCaseStudyAnalysisDoc.data();
                const timeFinishedAsDate = (docData.timeFinished as Timestamp).toDate();
                newHistory.push({
                    ...docData,
                    id: defaultCaseStudyAnalysisDoc.id,
                    timeStarted: (docData.timeStarted as Timestamp).toDate(),
                    timeFinished: timeFinishedAsDate,
                    timeFinishedStr: formatDate(timeFinishedAsDate),
                    customResults: customCaseStudyAnalysisResultDocsData,
                    parsedContent: ((x2js.xml2js(`<EntireDocument>${docData.content}</EntireDocument>`) as any).EntireDocument) as IEntireDocument,
                    content: ''
                } as IDefaultCaseStudyAnalysisResult);
            }
            setHistory(newHistory)
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setInitialLoading(false);
        }
    }

    useEffect(() => {
        if (history)
            initExpandedNodes(history);
    }, [history, location])

    useEffect(() => {
        if (!user)
            return;
        if (caseIdentifier) {
            retrieveHistory(user);
            return;
        }
        retrieveHistory(user);
    }, [caseIdentifier, user])
    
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

    const handleAnswerClick = (jobIdx: number, customAnswerIdx: number, caseIdentifier?: string) => {
        if (customAnswerIdx === -1) {
            if (expandedNodes.includes(`${jobIdx}`)) {
                setExpandedNodes(['-1']);
                setSelectedNodes([]);
                setSelectedAnswer(undefined)
                setSelectedAnswerTitle('');
                setQueryParams({}, 'customAnswerId', 'expanded');
            } else {
                setExpandedNodes(['-1', `${jobIdx}`]);
                setSelectedNodes([`${jobIdx}`])
                setSelectedAnswer(history[jobIdx].parsedContent)
                setSelectedAnswerTitle(`Default case summary for ${caseIdentifier}`)
                setQueryParams({
                    'expanded': history[jobIdx].id
                }, 'customAnswerId');
            }
            return;
        }
        if (customAnswerIdx === 0) {
            setSelectedAnswer(history[jobIdx].parsedContent)
            setSelectedAnswerTitle(`Default case summary for ${caseIdentifier}`)
            setQueryParams({
                'expanded': history[jobIdx].id
            }, 'customAnswerId');
            setSelectedNodes([`${jobIdx}-0`])
            return;
        }
        setSelectedNodes([`${jobIdx}-${customAnswerIdx}`])
        setSelectedAnswerTitle(`Answer to: ${history[jobIdx]!.customResults![customAnswerIdx - 1].prompt.replaceAll(VERBOSE_TEXT, '')}`)
        setSelectedAnswer(history[jobIdx]!.customResults![customAnswerIdx - 1].parsedContent)
        setQueryParams({
            'customAnswerId': history[jobIdx]!.customResults![customAnswerIdx - 1].id
        });
    }

    const changeCaseIdentifier = (job: IDefaultCaseStudyAnalysisResult, e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        e.preventDefault();
        e.stopPropagation();
        
        setCurrentSelectedJobId(job.id);
        setFormDialogTitle('Edit');
        setFormDialogContent("Edit this case study's case identifier");
        setFormDialogHasError(false);
        setFormDialogHelperText('');
        setFormDialogInitialValue(job.caseIdentifier);
        setFormDialogProceedText('Proceed');
        setFormDialogContentPlaceholder('Case identifier')
        setFormDialogOpen(true);
    }
    
    const proceedWithFormDialog = async (inputtedStr: string) => {
        if (!user)
            return;
        if (!inputtedStr || inputtedStr.trim() === "") {
            setFormDialogHasError(true);
            setFormDialogHelperText('Case identifier cannot be empty');
            return;
        }
        setFormDialogHasError(false);
        setFormDialogHelperText('');
        setFormDialogOpen(false);
        setLoading(true);
        try {
            const appId = await getAppID(user);
            const defaultCaseStudyAnalysisResultDocRef = doc(firestore, 'USERS', appId, 'CASE_STUDY_ANALYSIS_RESULTS', currentSelectedJobId);
            await updateDoc(defaultCaseStudyAnalysisResultDocRef, {
                caseIdentifier: inputtedStr
            })
            
            authorisedRequest({
                method: 'POST',
                url: 'https://case-study-app-7dbed.ts.r.appspot.com/changeStoreEntityName',
                data: {
                    appId,
                    newName: inputtedStr,
                    documentId: defaultCaseStudyAnalysisResultDocRef.id,
                    type: 'CASE_STUDY_ANALYSIS_DEFAULT_SUMMARY'
                }
            })
                .catch(err => console.error(err));

            const matchingJob = history.find(job => job.id === currentSelectedJobId);
            if (!matchingJob)
                throw new Error(`Error, no job exists with ID: ${currentSelectedJobId}`);
            matchingJob.caseIdentifier = inputtedStr;
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst updating the case identifier for the selected job. Please try again later', 'error', false, 5000);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div style={{width: '100%', height: '100vh', overflowY: 'auto', display: 'flex', justifyContent: 'center', marginTop: '10px', overflow: 'hidden'}}>
                <div style={{width: '100%', height: '100%', paddingLeft: '10px', paddingRight: '10px'}}>
                    <Grid container>
                        <Grid item xs={5}>
                            <TreeView
                                defaultExpanded={['-1']}
                                expanded={expandedNodes}
                                defaultCollapseIcon={<MinusSquare />}
                                defaultExpandIcon={<PlusSquare />}
                                defaultEndIcon={<CloseSquare />}
                                style={{overflowY: 'auto', height: '100vh'}}
                                defaultSelected={['-1']}
                                selected={selectedNodes}
                            >
                                <StyledTreeItem defaultChecked={true} nodeId="-1" label="Case studies" onClick={() => {
                                    setSelectedAnswer(undefined);
                                    setSelectedAnswerTitle('')
                                    const toSet = expandedNodes.includes('-1') ? [] : ['-1'];
                                    setExpandedNodes(toSet);
                                    setSelectedNodes(toSet);
                                }}>
                                    {history.map((job, jobIdx) => {
                                        return (
                                            <StyledTreeItem onClick={() => handleAnswerClick(jobIdx, -1, job.caseIdentifier)} key={`${jobIdx}`} nodeId={`${jobIdx}`} label={
                                                <Box display='flex' justifyContent='space-between'>
                                                    <Box>
                                                        <strong>Case Study: </strong>{job.caseIdentifier}
                                                        <br />
                                                        <span style={{fontSize: '13px'}}>
                                                            <strong>Completed: </strong>{job.timeFinishedStr}
                                                        </span>
                                                    </Box>
                                                    <IconButton edge="end" aria-label="delete" onClick={e => changeCaseIdentifier(job, e)}>
                                                        <Tooltip title="Change case study name">
                                                            <EditOutlined />
                                                        </Tooltip>
                                                    </IconButton>
                                                </Box>
                                            }>
                                                <StyledTreeItem key={`${jobIdx}-0`}  nodeId={`${jobIdx}-0`} label="Default case summary" onClick={() => handleAnswerClick(jobIdx, 0, job.caseIdentifier)} />
                                                {
                                                    job.customResults?.map((customResult, customResultIdx) => {
                                                        return (
                                                            <StyledTreeItem 
                                                                nodeId={`${jobIdx}-${customResultIdx + 1}`} 
                                                                key={`${jobIdx}-${customResultIdx + 1}`}
                                                                label={
                                                                    <>
                                                                        <strong>Answer to: </strong>{customResult.prompt.replace(VERBOSE_TEXT, '')}
                                                                    </>
                                                                }
                                                                onClick={() => handleAnswerClick(jobIdx, customResultIdx + 1)}
                                                            />
                                                        )
                                                    })
                                                }
                                            </StyledTreeItem>
                                        )
                                    })}
                                </StyledTreeItem>
                            </TreeView>
                        </Grid>
                        <Grid item xs={7}>
                            <Typography variant="h6" style={{textAlign: 'center'}}>
                                {selectedAnswerTitle}
                            </Typography>
                            <Paper elevation={3} style={{ padding: '10px', height: 'calc(100vh - 140px)', overflowY: 'auto' }}>
                                {
                                    selectedAnswer && selectedAnswer.QuestionAnswerPair
                                    ?
                                    (
                                        Array.isArray(selectedAnswer.QuestionAnswerPair)
                                        ?
                                        selectedAnswer.QuestionAnswerPair.map((questionAnswerPair, qaPairIndex) => {
                                            return (
                                                <React.Fragment key={qaPairIndex}>
                                                    {qaPairIndex !== 0 && <br />}
                                                    <span style={{ fontSize: '20px', fontStyle: 'italic' }}>{questionAnswerPair.Question.replaceAll(VERBOSE_TEXT, '')}</span>
                                                    <br />
                                                    <br />
                                                    {questionAnswerPair.Answer.split('\n').map((splitTxt, splitIndex) => {
                                                        return (
                                                            <React.Fragment key={`${qaPairIndex} - ${splitIndex}`}>
                                                                {splitTxt}
                                                                <br />
                                                            </React.Fragment>
                                                        )
                                                    })}
                                                    {
                                                        qaPairIndex !== (selectedAnswer.QuestionAnswerPair as IQuestionAnswerPair[]).length - 1 &&
                                                        <>
                                                            <br />
                                                            <hr />
                                                        </>
                                                    }
                                                </React.Fragment>
                                            )
                                        }) 
                                        :
                                        <React.Fragment>
                                            {selectedAnswer.QuestionAnswerPair.Answer.split('\n').map((splitTxt, splitIndex) => {
                                                return (
                                                    <React.Fragment key={`${splitIndex}`}>
                                                        {splitTxt}
                                                        <br />
                                                    </React.Fragment>
                                                )
                                            })}
                                        </React.Fragment>
                                    )
                                    :
                                    <Box justifyContent="center" alignItems="center" display="flex" width="100%" height="100%" flexDirection="column">
                                        <Typography variant="h6" style={{textAlign: 'center'}}>
                                            Select a case study to view its analysis
                                        </Typography>
                                        <Lottie 
                                            isClickToPauseDisabled={true} 
                                            options={{...defaultOptions, animationData: noCaseStudySelectedData}} 
                                            width={600} 
                                            height={600}
                                        />
                                    </Box>
                                }
                            </Paper>
                        </Grid>
                    </Grid>
                </div>
            </div>
            {
                formDialogOpen &&
                <FormDialog
                    open={formDialogOpen}
                    setOpen={setFormDialogOpen}
                    title={formDialogTitle}
                    content={formDialogContent}
                    handleProceed={proceedWithFormDialog}
                    handleCancel={() => setFormDialogOpen(false)}
                    hasError={formDialogHasError}
                    setHasError={setFormDialogHasError}
                    helperText={formDialogHelperText}
                    setHelperText={setFormDialogHelperText}
                    proceedText={formDialogProceedText}
                    cancelText='Cancel'
                    contentPlaceholder={formDialogContentPlaceholder}
                    initialValue={formDialogInitialValue}
                />
            }
            <Backdrop className={classes.backdrop} open={loading}>
                <CircularProgress color="inherit" />
            </Backdrop>
        </>
    )
}

export default AnalysisHistory