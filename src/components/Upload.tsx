import React, { useState, useEffect } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';
import extractTextFromPDF from '../utils/extractTextFromPDF';
import Button from '@material-ui/core/Button';
import { firestore, functions, auth } from '../firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import CustomDialog from './CustomDialog';

interface UploadProps {
    setFile: (file: File) => void;
}

const Upload: React.FC<UploadProps> = ({ setFile }) => {
//   const [files, setFiles] = useState<File[]>([]);
  const [isDropZoneMounted, setIsDropZoneMounted] = useState<boolean>(true);
//   const [modalOpen, setModalOpen] = useState(false);
//   const [modalContent, setModalContent] = useState('');
//   const [modalTitle, setModalTitle] = useState('');

//   const onSubmit = async () => {
//     if (files.length === 0) {
//         setModalContent("Please select documents of your choice for case analysis");
//         setModalTitle("Error");
//         setModalOpen(true);
//         return;
//     }
    
//     try {
//         for (const file of files) {
//             const pdfText = await extractTextFromPDF(file);
//             break;
//             httpsCallable(functions, 'startCaseStudyAnalysis')({
//                 content: pdfText,
//                 caseIdentifier: file.name
//             })
//         }
//         onClear();
//         setModalContent("Documents submitted for case analysis! You will receive an email when everything is all complete");
//         setModalTitle("Success!");
//         setModalOpen(true);
//     } catch (error) {
//         console.error(error);
//     }
//   };

    
    // const onClear = () => {
    //     setFiles([]);
    //     setIsDropZoneMounted(false);
    //     setTimeout(() => {
    //         setIsDropZoneMounted(true);
    //     }, 1)
    // }

    const onProceed = (files: File[]) => {
        setIsDropZoneMounted(false);
        setTimeout(() => {
            setIsDropZoneMounted(true);
        }, 1)
        setFile(files[0]);
    }

    return (
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <div style={{width: '100%', paddingLeft: '20vw', paddingRight: '20vw'}}>
                {
                    isDropZoneMounted &&
                    <DropzoneArea
                        dropzoneText='Drag and drop case to start process'
                        showFileNames
                        clearOnUnmount={true}
                        filesLimit={1}
                        onDrop={onProceed}
                    />
                }
                {/* <div style={{display: 'flex', justifyContent: 'center', marginTop: '10px'}}>
                    <Button 
                        variant="contained" 
                        style={{marginRight: '5px' }} 
                        onClick={onSubmit}
                        color="primary"
                    >
                        Submit
                    </Button>
                    <Button 
                        disabled={files.length === 0} 
                        variant="contained" 
                        color="secondary"
                        style={{marginLeft: '5px' }}
                        onClick={onClear}
                    >
                        Clear
                    </Button>
                </div> */}
                {/* <CustomDialog 
                    open={modalOpen} 
                    content={modalContent} 
                    title={modalTitle} 
                    setOpen={setModalOpen}
                    onProceed={() => setModalOpen(false)} 
                /> */}
            </div>
        </div>
    )
}

export default Upload