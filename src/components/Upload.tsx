import React, { ReactNode } from 'react'
import { DropzoneArea } from 'material-ui-dropzone';
import { Theme, makeStyles } from '@material-ui/core';

interface UploadProps {
    setFile: (file: File) => void;
    dropFileText: string;
    paddingHorizontal: string;
    infoNode: ReactNode;
    disabled: boolean;
}

const useStyles = makeStyles((theme: Theme) => ({
    root: {
        borderRadius: theme.spacing(2)
    },
    disabled: {
        opacity: 0.5,
        pointerEvents: 'none',
        border: '2px dashed red',
        color: 'red'
    }
}));

const Upload: React.FC<UploadProps> = ({ setFile, dropFileText, paddingHorizontal, infoNode, disabled }) => {
    const classes = useStyles();
    const onProceed = (files: File[]) => setFile(files[0]);

    return (
        <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <div style={{ width: '80vw', paddingLeft: paddingHorizontal , paddingRight: paddingHorizontal }}>
                <DropzoneArea
                    dropzoneText={dropFileText}
                    dropzoneProps={{
                        disabled,
                    }}
                    classes={{
                        root: `${classes.root} ${disabled ? classes.disabled : ''}`
                    }}
                    showFileNames
                    clearOnUnmount={true}
                    filesLimit={1}
                    onDrop={onProceed}
                    maxFileSize={100000000000}
                />
                {infoNode}
            </div>
        </div>
    )
}

export default Upload