import React from 'react';

function PageIssues({ pages }) {
  return (
    <div>
      <h2>Page Details</h2>
      {pages.map((page, idx) => {
        const issues = [];
        if (!page.titleExists) issues.push('Missing title tag');
        else if (!page.titleOk)
          issues.push(`Title length is ${page.titleLength} chars (recommended 30-65)`);

        if (!page.metaDescriptionExists) issues.push('Missing meta description');
        else if (!page.metaDescriptionOk)
          issues.push(`Meta description length is ${page.metaDescriptionLength} chars (recommended 70-160)`);

        if (!page.h1Ok) {
          if (page.h1Count === 0) issues.push('Missing <h1> heading');
          else issues.push(`Multiple <h1> headings (${page.h1Count} found)`);
        }

        if (!page.canonical) issues.push('Missing canonical tag');
        if (page.noindex) issues.push('Contains "noindex" directive');
        if (page.httpStatus !== 200) issues.push(`HTTP status ${page.httpStatus}`);
        if (!page.pageSizeOk)
          issues.push(`Page size ${(page.pageSize / (1024*1024)).toFixed(2)} MB (exceeds 2MB)`);

        return (
          <details key={idx} style={{ marginBottom: '10px' }}>
            <summary>
              <strong>{page.url}</strong> - Issues: {issues.length}
            </summary>
            {issues.length > 0 ? (
              <ul>
                {issues.map((issue, i) => (
                  <li key={i} style={{ color: 'red' }}>{issue}</li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'green' }}>No issues found</p>
            )}
          </details>
        );
      })}
    </div>
  );
}

export default PageIssues;