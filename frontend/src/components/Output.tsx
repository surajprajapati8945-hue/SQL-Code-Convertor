// Output.tsx
import React, { useEffect, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { useConvert } from '../context/LanguageContext';
import styles from '@/styles/Main.module.css';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faDownload, faGears } from '@fortawesome/free-solid-svg-icons';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import NotebookRenderer from './NotebookRenderer'; 

interface OutputProps {
    language: string;
    convertedCode: string;
    ipynbJsonData?: any; 
    onCopy: () => Promise<void>; 
    disabled?: boolean;
}

const outputLanguageExtensions: Record<string, any> = {
    py: python,
    sql: sql,
    ipynb: [], 
};

const Output: React.FC<OutputProps> = ({ language, convertedCode, ipynbJsonData, onCopy, disabled }) => {
    const { langTwo, convertToLanguage, userConvertedCode } = useConvert();
    const codeContent = convertedCode || "// Converted code will appear here...";
    const previousConvertToLanguage = useRef(convertToLanguage);

    useEffect(() => {
        if (language !== 'ipynb' && previousConvertToLanguage.current === 'ipynb') {
            userConvertedCode(''); 
        }
        langTwo(language);
        previousConvertToLanguage.current = language; 
    }, [language, langTwo, userConvertedCode]);

    const handleCopyCode = async () => {
        
        if (onCopy) {
            await onCopy();
        }
    };

    // New: Handler for copying individual notebook cells
    const handleCopyCellCode = async (contentToCopy: string) => {
        if (!contentToCopy) {
            toast.error("No content to copy from this cell!", { position: 'top-right' });
            return;
        }
        try {
            await navigator.clipboard.writeText(contentToCopy);
            toast.success('Cell code copied to clipboard!', { position: 'top-right' });
        } catch (error) {
            toast.error('Failed to copy cell code. Please try again.', { position: 'top-right' });
        }
    };


    const handleSaveCode = () => {
        if (!convertedCode && !ipynbJsonData) { // Check both if code or ipynb exists
            toast.error('No converted code to save!', { position: 'top-right' });
            return;
        }

        let fileExtension = '.txt';
        let contentToSave = codeContent;
        let mimeType = 'text/plain';

        if (language === 'py') {
            fileExtension = '.py';
        } else if (language === 'sql') {
            fileExtension = '.sql';
        } else if (language === 'ipynb') {
            fileExtension = '.ipynb';
            contentToSave = ipynbJsonData ? JSON.stringify(ipynbJsonData, null, 2) : ''; // Stringify ipynb data
            mimeType = 'application/json'; // Correct MIME type for JSON
        }

        const blob = new Blob([contentToSave], { type: `${mimeType};charset=utf-8` });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `converted_code${fileExtension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
        toast.success('File saved successfully!', { position: 'top-right' });
    };

    const currentOutputExtension = outputLanguageExtensions[language];
    const cmExtensions = Array.isArray(currentOutputExtension)
        ? currentOutputExtension
        : (typeof currentOutputExtension === 'function' ? [currentOutputExtension()] : []);

    return (
        <>
            <div>
                <div className={styles.lang_options_output}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <FontAwesomeIcon icon={faGears} style={{ marginRight: '8px' }} />
                        <select
                            value={language}
                            onChange={(e) => langTwo(e.target.value)}
                            className={styles.outputLanguageDropdown}
                            disabled={disabled}
                        >
                            <option value="">output</option>
                            <option value="ipynb">ipynb</option>
                            <option value="sql">sql</option>
                            <option value="py">py</option>
                        </select>
                    </div>

                    <button
                        onClick={handleCopyCode}
                        aria-label="Copy Code"
                        className={styles.copyButton}
                        disabled={disabled || language === 'ipynb'} // Disable if overall output is disabled
                    >
                        <FontAwesomeIcon icon={faCopy} size="lg" />
                    </button>

                    <button
                        onClick={handleSaveCode}
                        aria-label="Save Code"
                        className={styles.saveButton}
                        disabled={disabled} // Disable if overall output is disabled
                    >
                        <FontAwesomeIcon icon={faDownload} size="lg" />
                    </button>
                </div>
            </div>
            <div className={styles.codeMirrorContainer}>
                {language === 'ipynb' && ipynbJsonData ? (
                    <NotebookRenderer ipynbJsonData={ipynbJsonData} onCopyCell={handleCopyCellCode} />
                ) : (
                    <CodeMirror
                        className={styles.codeMirror}
                        value={codeContent}
                        height="calc(64vh - 0px)"
                        extensions={cmExtensions}
                        theme="light" // Check if "light" theme is defined or use default
                        editable={false}
                        style={{
                            fontSize: '14px',
                            border: '1px solid #ccc',
                            boxShadow: '0px 4px 10px rgba(0, 0, 0, 1)',
                            color: 'black',
                        }}
                    />
                )}
            </div>
        </>
    );
};

export default Output;
