// components/Editor.tsx
import { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql } from '@codemirror/lang-sql';
import { python } from '@codemirror/lang-python';
import { useConvert } from '../context/LanguageContext';
import styles from '@/styles/Main.module.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEraser, faUpload } from "@fortawesome/free-solid-svg-icons";
import { toast } from 'react-toastify';
import NotebookRenderer from './NotebookRenderer'; // Ensure this is imported

interface EditorProps {
    language: string;
    fileContent?: string;
    disabled?: boolean;
    setFileForUpload: (file: File | null) => void;
}

const inputLanguageExtensions: Record<string, any> = {
    sql: sql(),
    txt: [],
    py: python(),
    ipynb: [],
};

interface IpynbCell {
    cell_type: 'code' | 'markdown' | string;
    source: string[];
    outputs?: any[];
    metadata?: any;
}

interface IpynbData {
    cells?: IpynbCell[];
    metadata?: any;
    nbformat?: number;
    nbformat_minor?: number;
}

const allowedExtensions = ['.txt', '.sql', '.py', '.ipynb'];

const Editor: React.FC<EditorProps> = ({ language: initialLanguage, fileContent, disabled, setFileForUpload }) => {
    const [code, setCode] = useState(fileContent || "// Write any sql dialect code here ...");
    const [fileNameDisplay, setFileNameDisplay] = useState<string>('');
    const [fileExtensionDisplay, setFileExtensionDisplay] = useState<string>('');
    const [inputFormatLanguage, setInputFormatLanguage] = useState<string>(initialLanguage || 'sql');
    const [ipynbDataForEditor, setIpynbDataForEditor] = useState<IpynbData | null>(null);

    const { langOne, userCode } = useConvert();

    const uploadHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const fileName = file.name.toLowerCase();
            const fileExtension = `.${fileName.split('.').pop()}`;

            if (!allowedExtensions.includes(fileExtension)) {
                toast.error(`Unsupported file type: ${fileExtension}. Please upload .txt, .sql, .py, or .ipynb files.`, { position: 'top-right' });
                event.target.value = '';
                return;
            }

            const nameParts = file.name.split('.');
            const baseFileName = nameParts[0].toLowerCase();
            let displayExtension = '';

            if (nameParts.length > 1) {
                const lowerCaseExtension = `.${nameParts[nameParts.length - 1].toLowerCase()}`;
                displayExtension = lowerCaseExtension;
                if (inputLanguageExtensions[lowerCaseExtension.slice(1)]) {
                    setInputFormatLanguage(lowerCaseExtension.slice(1));
                } else {
                    setInputFormatLanguage('txt');
                }
            } else {
                setInputFormatLanguage('txt');
            }

            setFileExtensionDisplay(displayExtension);
            setFileNameDisplay(baseFileName);

            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;

                if (fileExtension === '.ipynb') {
                    try {
                        const json = JSON.parse(text);
                        setIpynbDataForEditor(json);
                        
                        const blob = new Blob([text], { type: 'application/json' });
                        const virtualFile = new File([blob], file.name, { type: 'application/json' });
                        setFileForUpload(virtualFile);
                        
                    } catch (error) {
                        toast.error('Failed to parse Jupyter Notebook file.');
                        setFileForUpload(null);
                        setIpynbDataForEditor(null);
                    }
                } else {
                    setCode(text);
                    userCode(text); // Set userCode for non-ipynb files
                    setIpynbDataForEditor(null); // Clear ipynb data if switching to non-ipynb
                    setFileForUpload(file);
                }
            };

            reader.readAsText(file);
        } else {
            setCode('');
            setFileNameDisplay('');
            setFileExtensionDisplay('');
            setInputFormatLanguage('sql');
            userCode(''); // Clear userCode when no file is selected
            setFileForUpload(null);
            setIpynbDataForEditor(null);
        }
    };

    const handleClear = () => {
        setCode('');
        setFileNameDisplay('');
        setFileExtensionDisplay('');
        setInputFormatLanguage('sql');
        userCode('');
        setFileForUpload(null);
        setIpynbDataForEditor(null);
    };

    useEffect(() => {
        if (initialLanguage && inputLanguageExtensions[initialLanguage.toLowerCase()]) {
            setInputFormatLanguage(initialLanguage.toLowerCase());
        }
    }, [initialLanguage]);

    useEffect(() => {
        langOne(inputFormatLanguage);
    }, [inputFormatLanguage, langOne]);

    // This useEffect ensures the global userCode context is updated when 'code' (for non-ipynb) changes
    useEffect(() => {
        if (fileExtensionDisplay !== '.ipynb') { 
            userCode(code);
        }
    }, [code, userCode, fileExtensionDisplay]);


    const currentInputExtension = inputLanguageExtensions[inputFormatLanguage];
    const cmExtensions = Array.isArray(currentInputExtension)
        ? currentInputExtension
        : (typeof currentInputExtension === 'function' ? [currentInputExtension()] : []);

    return (
        <div>
            <div className={styles.lang_options}>
                <div className={styles.buttonGroupLeft}>
                    <label className={styles.uploadButtonLabel}>
                        <FontAwesomeIcon icon={faUpload} size="lg" style={{ color: "black" }} />
                        <input
                            type="file"
                            accept=".txt,.sql,.py,.ipynb"
                            style={{ display: 'none' }}
                            onChange={uploadHandler}
                            disabled={disabled} // Disable upload during conversion
                        />
                    </label>
                    <button
                        onClick={handleClear}
                        aria-label="Clear Input"
                        className={styles.eraseButton}
                        disabled={disabled} // Disable clear during conversion
                    >
                        <FontAwesomeIcon icon={faEraser} size="lg" style={{ color: "black" }} />
                    </button>
                </div>
                <div className={styles.fileNameDisplay} style={{ marginLeft: 'auto' }}>
                    <strong>{fileNameDisplay}{fileExtensionDisplay}</strong>
                </div>
            </div>

            <div className={styles.codeMirrorContainer}>
                {fileExtensionDisplay === '.ipynb' && ipynbDataForEditor ? (
                    <div className={styles.notebookContainer}>
                        
                        <NotebookRenderer ipynbJsonData={ipynbDataForEditor} readOnly={true} />
                    </div>
                ) : (
                    <CodeMirror
                        className={styles.codeMirror}
                        value={code}
                        onChange={(value) => setCode(value)}
                        height='calc(64vh - 0px)' // Adjusted height to match output
                        extensions={cmExtensions}
                        theme="light"
                        readOnly={disabled ?? false} // Use disabled prop for readOnly
                        style={{
                            fontSize: '14px',
                            border: '1px solid #ccc',
                            borderRadius: '10px 10px 10px 10px',
                            boxShadow: '0px 4px 10px rgba(0, 0, 0, 1)',
                            color: 'black',
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default Editor;