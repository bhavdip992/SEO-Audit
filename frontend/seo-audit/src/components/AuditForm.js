import React, { useState } from 'react';

function AuditForm({ onSubmit, error }) {
  const [url, setUrl] = useState('');
  const [inputError, setInputError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setInputError('');
    try {
      new URL(url);
      onSubmit(url);
    } catch {
      setInputError('Please enter a valid URL (include http:// or https://)');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter website URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ width: '300px' }}
      />
      <button type="submit">Start Audit</button>
      {inputError && <p className="error">{inputError}</p>}
      {error && <p className="error">Error: {error}</p>}
    </form>
  );
}

export default AuditForm;