// components/NotebookRenderer.tsx
import React from 'react';
import styles from '@/styles/Main.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy } from '@fortawesome/free-solid-svg-icons';

interface NotebookRendererProps {
    ipynbJsonData: any;
    onCopyCell?: (content: string) => void; 
    readOnly?: boolean; 
}

const NotebookRenderer: React.FC<NotebookRendererProps> = ({ ipynbJsonData, onCopyCell, readOnly = false }) => {
    if (!ipynbJsonData || !ipynbJsonData.cells) {
        return <div className={styles.noContent}>No notebook content available.</div>;
    }

    return (
        <div className={styles.notebookContainer}>
            {ipynbJsonData.cells.map((cell: any, index: number) => {
                const cellContent = Array.isArray(cell.source) ? cell.source.join('') : cell.source;

                if (cell.cell_type === 'markdown') {
                    return (
                        <div key={index} className={`${styles.cell} ${styles.markdownCell}`}>
                            <div dangerouslySetInnerHTML={{ __html: cellContent }} />
                        </div>
                    );
                } else if (cell.cell_type === 'code') {
                    return (
                        <div key={index} className={`${styles.cell} ${styles.codeCell}`}>
                            {!readOnly && ( 
                                <div className={styles.cellHeader}>
                                    <span className={styles.cellTypeIndicator}>Code Cell</span>
                                    <button
                                        className={styles.copyCellButton}
                                        onClick={() => onCopyCell && onCopyCell(cellContent)} 
                                        title="Copy cell code"
                                    >
                                        <FontAwesomeIcon icon={faCopy} />
                                    </button>
                                </div>
                            )}
                            <pre><code>{cellContent}</code></pre>
                            {cell.outputs && cell.outputs.length > 0 && (
                                <div className={styles.outputSection}>
                                    <div className={styles.outputHeader}>Output</div>
                                    {cell.outputs.map((output: any, outputIndex: number) => (
                                        <div key={outputIndex} className={styles.output}>
                                            {output.output_type === 'stream' && output.text && (
                                                <pre className={styles.output_stream}>{output.text.join('')}</pre>
                                            )}
                                            {output.output_type === 'execute_result' && output.data && output['text/plain'] && (
                                                <pre className={styles.output_result}>{output['text/plain'].join('')}</pre>
                                            )}
                                            {output.output_type === 'display_data' && output.data && output['image/png'] && (
                                                <img src={`data:image/png;base64,${output['image/png']}`} alt="output image" className={styles.output_image}/>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                }
                return null;
            })}
        </div>
    );
};

export default NotebookRenderer;