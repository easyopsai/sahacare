import React from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  currentLanguage: 'hausa' | 'french';
  helpText?: string;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required = false,
  children,
  currentLanguage,
  helpText
}) => {
  const requiredText = currentLanguage === 'hausa' ? '(wajibi)' : '(requis)';
  
  return (
    <div className="form-field">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && (
          <span className="text-red-600 ml-1">
            * {requiredText}
          </span>
        )}
      </label>
      
      <div className="form-input-container">
        {children}
      </div>
      
      {helpText && (
        <p className="mt-1 text-sm text-gray-500">
          {helpText}
        </p>
      )}
      
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <span className="mr-1">⚠️</span>
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;