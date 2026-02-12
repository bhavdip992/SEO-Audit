import React, { useState } from 'react';
import axios from 'axios';
import AuditForm from './components/AuditForm';
import AuditSummary from './components/AuditSummary';
import PageIssues from './components/PageIssues';

function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startAudit = async (url) => {
    setLoading(true);
    setError('');
    setResults(null);
    try {
      // Start audit by calling backend
      const response = await axios.post('http://192.168.10.54:4000/api/audit', { url });
      const auditId = response.data.auditId;
      // Retrieve the results (assuming quick completion)
      const getRes = await axios.get(`http://192.168.10.54:4000/api/audit/${auditId}`);
      setResults(getRes.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>SEO Audit Tool</h1>
      {!results && (
        <AuditForm onSubmit={startAudit} error={error} />
      )}
      {loading && <p>Auditing in progress...</p>}
      {results && (
        <>
          <AuditSummary summary={results.summary} />
          <PageIssues pages={results.pages} />
        </>
      )}
    </div>
  );
}

export default App;