// App.tsx
import { useState } from 'react';
import { RotatingLines } from 'react-loader-spinner';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Editor from './Editor';
import Output from './Output';
import { useConvert } from '../context/LanguageContext';
import Footer from './Footer';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { useRouter } from 'next/router';
import styles from '@/styles/Main.module.css';
import Link from 'next/link';
import LoadingOverlay from './LoadingOverlay'; // <--- Import the new component
import headerstyle from '@/styles/Header.module.css'
import Content from './content'

const languageExtensions: Record<string, any> = {
    sql: sql,
    python: python, // Assuming pyspark also uses python highlighting
    py: python,
    ipynb: [],
};

const cleanCode = (response: string): string => response.trim();

const App: React.FC = () => {
    const {
        code,
        convertedCode,
        language,
        convertToLanguage,
        userConvertedCode,
    } = useConvert();

    const [isFileUploading, setIsFileUploading] = useState(false);
    const [isConverting, setIsConverting] = useState(false);
    const [fileContent, setFileContent] = useState<string>("");
    const [ipynbJsonData, setIpynbJsonData] = useState<any>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // States for the loader and percentage
    const [showLoader, setShowLoader] = useState(false);
    const [progressPercent, setProgressPercent] = useState(0); // Renamed for clarity with backend polling

    const router = useRouter();

    const showToast = (type: 'success' | 'error' | 'info', message: string) => {
        toast[type](message, { position: 'top-right' });
    };

    const handleCopyCode = async () => {
        const codeToCopy = cleanCode((convertedCode || fileContent || ""));
        if (!codeToCopy || codeToCopy === "// Converted code will appear here...") {
            showToast("error", "No converted code to copy!");
            return;
        }
        try {
            await navigator.clipboard.writeText(codeToCopy);
            showToast('success', 'Code copied to clipboard!');
        } catch (error) {
            showToast('error', 'Failed to copy code. Please try again.');
        }
    };

    const performConversion = async (templateId: string | null = null) => {
        const basePath = process.env.NEXT_PUBLIC_API_BASE_URL;
        setIsFileUploading(true);
        setIsConverting(true);
        userConvertedCode('');
        setIpynbJsonData(null);

        try {
            const formData = new FormData();
            const isFileUpload = selectedFile !== null;
            const isCodeInput = code.trim().length > 0;

            if (isFileUpload && selectedFile) {
                formData.append("file", selectedFile);
            } else if (isCodeInput) {
                formData.append("input_code", code);
            } else {
                showToast("error", "No code or file provided for conversion.");
                setIsFileUploading(false);
                setIsConverting(false);
                return;
            }

            formData.append("format", convertToLanguage || 'sql');

            if (templateId) {
                formData.append("template_id", templateId);
            }
            console.log("-----------------------------------basepath before fetch:--------------------", basePath);
            const startTime = Date.now();

            const res = await fetch(`${basePath}/convert-sql-to-notebook`, {
                method: "POST",
                body: formData,
            });

            const endTime = Date.now();
            const durationInSeconds = (endTime - startTime) / 1000;
            let displayTime;

            if (durationInSeconds > 60) {
                const minutes = Math.floor(durationInSeconds / 60);
                const seconds = (durationInSeconds % 60).toFixed(2);
                displayTime = `${minutes} min ${seconds} sec`;
            } else {
                displayTime = `${durationInSeconds.toFixed(2)} seconds`;
            }

            if (res.ok) {
                const blob = await res.blob();
                let extractedContent: string | any = "";

                if (convertToLanguage === 'ipynb') {
                    const text = await blob.text();
                    try {
                        const jsonData = JSON.parse(text);
                        setIpynbJsonData(jsonData);
                        extractedContent = JSON.stringify(jsonData, null, 2);
                        showToast('success', `Conversion successful!\nResponse received in ${displayTime} seconds.`);
                    } catch (parseError) {
                        console.error("Error parsing ipynb response:", parseError);
                        extractedContent = `Error parsing ipynb response: ${parseError}`;
                        showToast('error', 'Failed to parse notebook response.');
                        setIpynbJsonData(null);
                    }
                } else {
                    extractedContent = await blob.text();
                    showToast('success', `Conversion successful!\nResponse received in ${displayTime} seconds.`);
                }

                userConvertedCode(cleanCode(
                    typeof extractedContent === 'string' ? extractedContent : JSON.stringify(extractedContent, null, 2)
                ));
            } else {
                const errorText = await res.text();
                let backendErrorMessage = `Error: ${res.status} ${res.statusText}`;
                try {
                    const errorData = JSON.parse(errorText);
                    backendErrorMessage = errorData?.detail || backendErrorMessage;
                    console.error("Backend error response (parsed):", errorData);
                } catch (parseError) {
                    console.error("Backend error response (raw):", errorText);
                    backendErrorMessage = `Error: ${res.status} ${res.statusText}. Details: ${errorText.substring(0, 200)}...`;
                }
                userConvertedCode(`Error: ${backendErrorMessage}`);
                showToast('error', backendErrorMessage);
                setIpynbJsonData(null);
            }
        } catch (error: any) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error("Error during conversion fetch:", error);
            userConvertedCode(`An error occurred during conversion: ${errorMessage}`);
            showToast('error', 'An error occurred during conversion.');
            setIpynbJsonData(null);
        } finally {
            setIsFileUploading(false);
            setIsConverting(false);
        }
    };

    const translateHandler = async (e: React.FormEvent) => {
        e.preventDefault();

        const hasInput = selectedFile !== null || code.trim().length > 0;

        if (!hasInput) {
            showToast("error", "Please provide code or upload a file.");
            return;
        }

        if (!convertToLanguage) {
            showToast("error", "Please select Output Format.");
            return;
        }

        performConversion(convertToLanguage === 'ipynb' ? 'classic' : null);
    };


    const outputLanguage = convertToLanguage;
    const outputExtension = languageExtensions[outputLanguage] || [];

    return (
        <main className={styles.main}>
            <div className={headerstyle.header}>
                {/* <img src="/altysys_logo.png" onClick={() => router.reload()} className={styles.logo} alt="logo" /> */}
                <img src="./altysys_logo.png" onClick={() => router.reload()} className={headerstyle.logo} alt="logo" />
                <div className={headerstyle.heading_container} >
                    <p className={headerstyle.title}>SQL Migrator <br></br> <strong className={headerstyle.subtitle}>AI-Powered SQL Dialect converter for Databricks</strong></p>
                </div>
                <div className={headerstyle.rightbuttons}>
                    <Link href="/about" className={headerstyle.headerButton}>
                        About
                    </Link>
                    <a href='https://altysys.com/contact-us/' className={headerstyle.headerButton} target="_blank" rel="noopener noreferrer">Contact Us </a>
                </div>
            </div>

            <div className={styles.app}>

                <Content />

                <ToastContainer autoClose={3000} />
                <div className={styles.editorparent}>
                    <div className={styles.editorsContainer}>
                        <div className={styles.inputBox}>
                            <Editor
                                language={language}
                                fileContent={fileContent}
                                disabled={isConverting}
                                setFileForUpload={setSelectedFile}
                            />
                        </div>

                        <div className={styles.outputBox}>
                            <Output
                                language={outputLanguage}
                                convertedCode={convertedCode}
                                ipynbJsonData={ipynbJsonData}
                                onCopy={handleCopyCode}
                                disabled={isConverting}
                            />
                        </div>
                    </div>
                    <div className={styles.convertButtonWrapper}>
                        <button
                            onClick={translateHandler}
                            className={styles.convert_btn}
                            disabled={isFileUploading || isConverting}
                        >
                            {isConverting ? (
                                <div className={styles.spinner}>
                                    <RotatingLines strokeColor="white" strokeWidth="5" animationDuration="0.75" width="20" visible />
                                </div>
                            ) : (
                                '⚡Convert'
                            )}
                        </button>
                    </div>
                </div>
            </div>
            <Footer />

            {showLoader && (
                <LoadingOverlay
                    percentage={progressPercent} // Pass the actual progress from polling
                    message="Converting your code..."
                />
            )}
        </main>
    );
};

export default App;