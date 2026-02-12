import React from 'react';

function AuditSummary({ summary }) {
  const { totalPages, issues } = summary;
  return (
    <div>
      <h2>Audit Summary</h2>
      <p>Total Pages: {totalPages}</p>
      <p>Issues Found:</p>
      <ul>
        <li>Title issues: {issues.title}</li>
        <li>Meta description issues: {issues.metaDescription}</li>
        <li>H1 issues: {issues.h1Count}</li>
        <li>Canonical tag issues: {issues.canonical}</li>
        <li>Noindex tags: {issues.noindex}</li>
        <li>HTTP status issues: {issues.status}</li>
        <li>Page size issues: {issues.pageSize}</li>
      </ul>
    </div>
  );
}

export default AuditSummary;