  import { useState, createContext, useContext } from 'react';

  interface APIResponse {
    converted_code?: string;
    error?: string;
  }

  interface ConvertedFile {
    filename: string;
    converted_code: string;
  }

  interface FileUploadResponse {
    converted_files?: ConvertedFile[];
    error?: string;
  }

  interface ConverterContextInterface {
    code: string;
    convertedCode: string;
    language: string;
    convertToLanguage: string;
    loading: boolean;
    langOne: (data: string) => void;
    langTwo: (data: string) => void;
    userCode: (data: string) => void;
    userConvertedCode: (data: string) => void;
    fetchCode: (code: string, language: string, convertToLanguage: string) => Promise<APIResponse>;
    fetchFiles: (files: FileList) => Promise<FileUploadResponse>;
  }

  const ConverterContext = createContext<ConverterContextInterface | undefined>(undefined);

  const LanguageContext = ({ children }: { children: React.ReactNode }) => {
    const [code, setCode] = useState<string>('');
    const [convertedCode, setConvertedCode] = useState<string>('');
    const [language, setLanguage] = useState<string>('sql');
    const [convertToLanguage, setConvertToLanguage] = useState<string>('pyspark');
    const [loading, setLoading] = useState<boolean>(false);

    const langOne = (lang: string) => setLanguage(lang);
    const langTwo = (lang: string) => setConvertToLanguage(lang);
    const userCode = (codeInput: string) => setCode(codeInput);
    const userConvertedCode = (converted: string) => setConvertedCode(converted);

    // Helper function to handle fetch requests
    const handleFetch = async (url: string, method: string, body: any) => {
      try {
        setLoading(true);
        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await response.json();
        return data;
      } catch (error) {
        return { error: "Error connecting to backend." };
      } finally {
        setLoading(false);
      }
    };

    // Function to fetch code conversion response
    const fetchCode = async (code: string, language: string, convertToLanguage: string): Promise<APIResponse> => {
      return handleFetch("http://127.0.0.1:8000/convert-sql-to-notebook", "POST", { source_lang: language, input_code: code, target_lang: convertToLanguage });
    };

    // Function to handle file uploads and send to the backend for conversion
    const fetchFiles = async (files: FileList): Promise<FileUploadResponse> => {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("files", files[i]);
      }

      try {
        const response = await fetch("http://127.0.0.1:8000/convert-sql-to-notebook", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (data.converted_files) {
          return data.converted_files;
        } else {
          return { error: "Conversion failed! No valid response from backend." };
        }
      } catch (error) {
        return { error: "Error connecting to backend." };
      }
    };

    return (
      <ConverterContext.Provider value={{
        code, convertedCode, language, convertToLanguage, 
        langOne, langTwo, userCode, userConvertedCode, 
        loading, fetchCode, fetchFiles
      }}>
        {children}
      </ConverterContext.Provider>
    );
  };

  export const useConvert = () => {
    const context = useContext(ConverterContext);
    if (!context) {
      throw new Error("useConvert must be used within a LanguageContext provider");
    }
    return context;
  };

  export default LanguageContext;
