import React from 'react'
import { DropzoneArea } from 'material-ui-dropzone';

interface UploadProps {
    setFile: (file: File) => void;
    dropFileText: string;
    paddingHorizontal: string;
}

const Upload: React.FC<UploadProps> = ({ setFile, dropFileText, paddingHorizontal }) => {

    const onProceed = (files: File[]) => setFile(files[0]);

    return (
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <div style={{ width: '80vw', paddingLeft: paddingHorizontal , paddingRight: paddingHorizontal }}>
                <DropzoneArea
                    dropzoneText={dropFileText}
                    showFileNames
                    clearOnUnmount={true}
                    filesLimit={1}
                    onDrop={onProceed}
                    maxFileSize={100000000000}
                />
            </div>
        </div>
    )
}

export default Upload