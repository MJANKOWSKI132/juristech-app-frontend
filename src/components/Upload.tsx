import React, { useState } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';

interface UploadProps {
    setFile: (file: File) => void;
}

const Upload: React.FC<UploadProps> = ({ setFile }) => {
    const [isDropZoneMounted, setIsDropZoneMounted] = useState<boolean>(true);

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
            </div>
        </div>
    )
}

export default Upload